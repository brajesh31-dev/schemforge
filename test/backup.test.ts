import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { copyFiles } from '../src/index.ts';

const backupFiles = copyFiles; // files folder to the off-host folder
const restoreFiles = (from: string, to: string) => copyFiles(from, to, { create: true }); // the off-host folder back to a files folder

const A = Buffer.from('invented bytes A');
const B = Buffer.from('invented bytes B');
const hex = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

function setup(): { files: string; off: string } {
  const root = mkdtempSync(join(tmpdir(), 'bp-backup-'));
  const files = join(root, 'files');
  mkdirSync(files);
  writeFileSync(join(files, `${hex(A)}.stl`), A);
  writeFileSync(join(files, `${hex(B)}.3mf`), B);
  mkdirSync(join(root, 'off-host'));
  return { files, off: join(root, 'off-host') };
}

test('a missing off-host folder (a disk not mounted) is a problem, and nothing is created', () => {
  const { files, off } = setup();
  const missing = join(off, 'not-mounted');
  assert.match(backupFiles(files, missing).problems.join(), /does not exist/);
  assert.equal(existsSync(missing), false);
});

test('a link in the files folder is reported as not a plain file and not copied', () => {
  const { files, off } = setup();
  const name = `${'0'.repeat(64)}.stl`;
  symlinkSync(join(files, `${hex(A)}.stl`), join(files, name));
  const report = backupFiles(files, off);
  assert.match(report.problems.join(), /not a plain file/);
  assert.equal(existsSync(join(off, name)), false);
});

test('the nightly copy writes every file and a second run copies nothing', () => {
  const { files, off } = setup();
  const first = backupFiles(files, off);
  assert.equal(first.copied.length, 2);
  assert.deepEqual(first.problems, []);
  assert.deepEqual(readFileSync(join(off, `${hex(A)}.stl`)), A);
  const second = backupFiles(files, off);
  assert.deepEqual(second.copied, []);
  assert.equal(second.present.length, 2);
});

test('a source file that does not match its hash is reported and not copied', () => {
  const { files, off } = setup();
  writeFileSync(join(files, `${hex(A)}.stl`), 'changed');
  const report = backupFiles(files, off);
  assert.equal(report.problems.length, 1);
  assert.match(report.problems[0]!, /does not match its hash/);
  assert.deepEqual(readdirSync(off), [`${hex(B)}.3mf`]);
});

test('a damaged file in the off-host folder is reported and never overwritten', () => {
  const { files, off } = setup();
  backupFiles(files, off);
  writeFileSync(join(off, `${hex(A)}.stl`), 'damaged');
  const report = backupFiles(files, off);
  assert.equal(report.problems.length, 1);
  assert.match(report.problems[0]!, /not overwritten/);
  assert.equal(readFileSync(join(off, `${hex(A)}.stl`), 'utf8'), 'damaged');
});

test('entries that are not stored files are skipped, and a missing source is a problem', () => {
  const { files, off } = setup();
  writeFileSync(join(files, 'notes.txt'), 'x');
  assert.deepEqual(backupFiles(files, off).skipped, ['notes.txt']);
  assert.equal(backupFiles(join(files, 'nope'), off).problems.length, 1);
});

test('the restore drill: a lost files folder comes back from the off-host copy, every file checked', () => {
  const { files, off } = setup();
  backupFiles(files, off);
  const lost = join(files, '..', 'new-mac-files');
  const report = restoreFiles(off, lost);
  assert.equal(report.copied.length, 2);
  assert.deepEqual(report.problems, []);
  assert.deepEqual(readFileSync(join(lost, `${hex(B)}.3mf`)), B);
});

test('the command copies both ways and exits 1 on a hash problem', () => {
  const { files, off } = setup();
  const run = (...args: string[]) => spawnSync('node', ['src/backup-cli.ts', ...args], { encoding: 'utf8' });
  assert.equal(run('backup', files, off).status, 0);
  const restored = join(files, '..', 'restored');
  assert.equal(run('restore', restored, off).status, 0);
  assert.equal(readdirSync(restored).length, 2);
  writeFileSync(join(off, `${hex(A)}.stl`), 'damaged');
  const bad = run('restore', join(files, '..', 'again'), off);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /1 problem/);
  assert.equal(run('backup').status, 2);
});
