// F-107-T02 (ported from nerv's F-105): a pull request names itself in the backlog before it merges, so the records
// never fall behind main. Reads the PR number from the GitHub event (or --pr N) and looks for it in the record sources
// (their note fragments included), the task files' `prs` entries, an authored docs/BACKLOG.md and docs/archive on the
// branch. Skips runs with no PR and bot-authored PRs.
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Where a PR may name itself: a record, a task's `prs` entry, an authored ledger, or the archive and its log. */
export const PLACES = [
  'docs/work/records/*.md',
  'docs/work/notes/<ID>/*.md',
  'docs/work/tasks/*.json (prs)',
  'docs/BACKLOG.md',
  'docs/archive/*.md',
];

const files = (dir, pattern) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((name) => pattern.test(name))
        .map((name) => join(dir, name))
    : [];

function notesFolder(root) {
  let records = 'docs/work/records';
  try {
    records = JSON.parse(readFileSync(join(root, '.harness.json'), 'utf8')).workItems?.records ?? records;
  } catch {
    /* no stamp: the default folders */
  }
  return join(root, records, '..', 'notes');
}
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The files on the branch that name PR `pr`: a bare `#N` (not `nerv#N` or `other/#N`, which name another repository's
 * PR), a link to `github.com/<repo>/pull/N` when `repo` (owner/name) is known, or `"pr": N` in a task file.
 */
export function findPrReferences(root, pr, repo = '') {
  if (!Number.isInteger(pr) || pr < 1) throw new Error(`Invalid PR number: ${pr}`);
  const link = repo ? `|github\\.com/${escape(repo)}/pull/${pr}(?![0-9])` : '';
  const inText = new RegExp(`(?:(?<![\\w/#.-])#${pr}(?![0-9])${link})`, 'i');
  const found = [];
  for (const path of [
    ...files(join(root, 'docs/work/records'), /\.md$/),
    // B-189-T03: a record's note fragments, in the notes folder beside workItems.records
    ...files(notesFolder(root), /^[BF]-\d{3,}$/).flatMap((dir) => files(dir, /\.md$/)),
    ...files(join(root, 'docs'), /^BACKLOG\.md$/),
    ...files(join(root, 'docs/archive'), /\.md$/),
  ])
    if (inText.test(readFileSync(path, 'utf8'))) found.push(shown(root, path));
  for (const path of files(join(root, 'docs/work/tasks'), /\.json$/)) {
    let task;
    try {
      task = JSON.parse(readFileSync(path, 'utf8'));
    } catch {
      continue;
    }
    if (Array.isArray(task.prs) && task.prs.some((entry) => entry?.pr === pr)) found.push(shown(root, path));
  }
  return found;
}

/** A path relative to the root with `/` separators, the same on Windows (F-105, Windows CI 2026-11-18). */
const shown = (root, path) => relative(root, path).split(sep).join('/');

/** The PR this run checks, or why it is skipped. */
export function prFromEvent(event) {
  const pull = event?.pull_request;
  if (!pull || !Number.isInteger(pull.number)) return { skip: 'not a pull request run' };
  if (pull.user?.type === 'Bot') return { skip: `opened by ${pull.user.login ?? 'a bot'}` };
  return { pr: pull.number };
}

function main(argv, env) {
  const flag = argv.indexOf('--pr');
  let target;
  if (flag >= 0) {
    const pr = Number(argv[flag + 1]);
    if (!Number.isInteger(pr) || pr < 1) {
      console.error(`--pr needs a PR number, got ${argv[flag + 1] ?? 'nothing'}.`);
      return 1;
    }
    target = { pr };
  } else if (env.GITHUB_EVENT_PATH && existsSync(env.GITHUB_EVENT_PATH))
    target = prFromEvent(JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')));
  else target = { skip: 'no pull request event' };
  if ('skip' in target) {
    console.log(`PR record check skipped: ${target.skip}.`);
    return 0;
  }
  const found = findPrReferences(process.cwd(), target.pr, env.GITHUB_REPOSITORY ?? '');
  if (found.length) {
    console.log(`PR #${target.pr} is named in ${found.join(', ')}.`);
    return 0;
  }
  console.error(
    `PR #${target.pr} is named in no record. Name it by number in the record it changes (a link to /pull/${target.pr}), ` +
      `in its task file's "prs", or, for a change with no product record, in the reconciliation log entry: ${PLACES.join('; ')}. ` +
      'Push that before the checks finish (AGENTS.md, "What the agent does on its own").',
  );
  return 1;
}

const direct = (() => {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] ?? '');
  } catch {
    return false;
  }
})();
if (direct) process.exitCode = main(process.argv.slice(2), process.env);
