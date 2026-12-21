// F-108-T04 (ported from nerv): lists tracked source files over a line budget, so a file that keeps growing is seen
// before it is hard to change. Warn only: it never fails the build. Off unless .harness.json has `sourceSize`:
//   maxLines  the budget (default 600)
//   exclude   path prefixes to skip, e.g. generated code (`./` and backslashes are normalised)
// It scans every tracked file with a source extension of the common stacks; files over 2 MB are skipped as generated.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SOURCE = /\.(ts|tsx|js|jsx|mjs|cjs|css|scss|html|py|go|rs|java|kt|swift|cs|rb|php)$/;
export const DEFAULT_MAX_LINES = 600;

const normalise = (prefix) => prefix.replace(/\\/g, '/').replace(/^\.\//, '');
// A file this large is generated or bundled, not written: count it without reading it whole.
const MAX_BYTES = 2_000_000;

/** Tracked source files over the budget, longest first. */
export function longSourceFiles(files, read, { maxLines = DEFAULT_MAX_LINES, exclude = [] } = {}) {
  const found = [];
  for (const path of files) {
    if (!SOURCE.test(path) || exclude.some((prefix) => path.startsWith(normalise(prefix)))) continue;
    let text;
    try {
      text = read(path);
    } catch {
      continue; // deleted in the working tree, or too large to be written by hand
    }
    const lines = text.length === 0 ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
    if (lines > maxLines) found.push({ path, lines });
  }
  return found.sort((a, b) => b.lines - a.lines || a.path.localeCompare(b.path));
}

function main() {
  const stamp = existsSync('.harness.json') ? JSON.parse(readFileSync('.harness.json', 'utf8')) : {};
  const setting = stamp.sourceSize;
  if (!setting || typeof setting !== 'object') {
    console.log('Source sizes: off (no sourceSize in .harness.json).');
    return;
  }
  const maxLines = Number.isInteger(setting.maxLines) && setting.maxLines > 0 ? setting.maxLines : DEFAULT_MAX_LINES;
  const exclude = Array.isArray(setting.exclude) ? setting.exclude.filter((p) => typeof p === 'string') : [];
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
    .split('\0')
    .filter(Boolean);
  const read = (path) => {
    if (statSync(path).size > MAX_BYTES) throw new Error('too large'); // skipped like a deleted file
    return readFileSync(path, 'utf8');
  };
  const long = longSourceFiles(files, read, { maxLines, exclude });
  if (!long.length) {
    console.log(`Source sizes: every tracked source file is ${maxLines} lines or fewer.`);
    return;
  }
  console.log(`! ${long.length} source file(s) over ${maxLines} lines (warn only):`);
  for (const file of long) console.log(`  - ${file.path}: ${file.lines} lines`);
}

function safely() {
  try {
    main();
  } catch (e) {
    console.log(`! Source sizes could not run (warn only): ${e.message.split('\n')[0]}`);
  }
}

const direct = (() => {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] ?? '');
  } catch {
    return false;
  }
})();
if (direct) safely();
