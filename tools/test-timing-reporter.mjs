// F-108-T03: a `node --test` reporter that prints each test file's wall time and the tests that started and never
// finished (a file killed mid-run). The quiet reporter stays the default; add this one beside it, e.g.
//   node --test --test-reporter=./tools/quiet-reporter.mjs --test-reporter-destination=stdout \
//     --test-reporter=./tools/test-timing-reporter.mjs --test-reporter-destination=.test-timing.txt
// Output, one record per line, tab-separated, paths relative with `/` (stable for the F-105 flaky-test column):
//   started<TAB><file>                  as the file's first test is dequeued
//   timing<TAB><milliseconds><TAB><file> as the file finishes (with process isolation), else at the end of the run
//   unfinished<TAB><file><TAB><test>    at the end: dequeued and never completed
// Lines stream as events arrive: if the runner itself dies, a `started` file with no `timing` line never finished.
// Limits: times are arrival times (spawn and queue wait included; rank them, do not compare them as runtimes); a test
// stopped by --test-timeout completes as a failure, so it shows as a `timing` near the timeout, not as `unfinished`.
import { relative, resolve, sep } from 'node:path';

const where = (file) => (file ? (relative(process.cwd(), resolve(file)) || file).split(sep).join('/') : '');

export default async function* timingReporter(source) {
  const started = new Map(); // file -> ms when its first test was dequeued
  const finished = new Map(); // file -> ms of its last completed test
  const timed = new Set(); // files whose timing line is out
  const running = new Map(); // `${file}\0${nesting}\0${name}` -> { file, name }, dequeued and not completed
  for await (const { type, data } of source) {
    const file = where(data?.file);
    if (!file) continue;
    const key = `${file}\0${data.nesting}\0${data.name}`;
    if (type === 'test:dequeue') {
      if (!started.has(file)) {
        started.set(file, Date.now());
        yield `started\t${file}\n`;
      }
      running.set(key, { file, name: data.name });
    } else if (type === 'test:complete') {
      running.delete(key);
      finished.set(file, Date.now());
      // with process isolation the file itself is a top-level test named after it: its completion ends the file
      if (data.nesting === 0 && where(data.name) === file && !timed.has(file)) {
        timed.add(file);
        yield `timing\t${finished.get(file) - started.get(file)}\t${file}\n`;
      }
    }
  }
  for (const [file, at] of [...started].sort(([a], [b]) => a.localeCompare(b)))
    if (!timed.has(file)) yield `timing\t${Math.max(0, (finished.get(file) ?? at) - at)}\t${file}\n`;
  for (const { file, name } of [...running.values()].sort((a, b) => a.file.localeCompare(b.file)))
    if (where(name) !== file) yield `unfinished\t${file}\t${name}\n`;
}
