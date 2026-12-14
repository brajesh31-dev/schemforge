// The nightly copy of the files folder to the off-host folder, and the restore from it (F-003-T02).
// Both directions are one operation: copy every `<sha256>.<ext>` the target lacks, then check each
// file against the hash in its name. A file already in the target is never overwritten.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const STORED = /^([0-9a-f]{64})\.[a-z0-9]{1,10}$/;

export type CopyReport = {
  copied: string[]; // stored names written to the target
  present: string[]; // stored names already in the target whose bytes match their hash
  skipped: string[]; // entries of the source that are not stored files (left alone)
  problems: string[]; // a source or target file whose bytes do not match its hash, or a copy that failed
};

function hashOfFile(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function isFileWithHash(path: string, hex: string): boolean {
  return lstatSync(path).isFile() && hashOfFile(path) === hex;
}

// The nightly copy is copyFiles(filesFolder, offHost); the restore drill is copyFiles(offHost, filesFolder).
// Copies the files `from` has and `to` lacks, each checked by hash: the source before the copy, the copy after it.
// The off-host folder must already exist (`create` false): a disk or share that is not mounted is a problem, never a
// new local folder. The restore drill may create the files folder.
export function copyFiles(from: string, to: string, options: { create?: boolean } = {}): CopyReport {
  const report: CopyReport = { copied: [], present: [], skipped: [], problems: [] };
  if (!existsSync(from)) {
    report.problems.push(`${from} does not exist`);
    return report;
  }
  if (!existsSync(to) && !options.create) {
    report.problems.push(`${to} does not exist (is the disk mounted?)`);
    return report;
  }
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    const hex = STORED.exec(name)?.[1];
    if (!hex) {
      report.skipped.push(name);
      continue;
    }
    if (!lstatSync(join(from, name)).isFile()) {
      report.problems.push(`${name} in ${from} is not a plain file (a link or a folder): not copied`);
      continue;
    }
    if (!isFileWithHash(join(from, name), hex)) {
      report.problems.push(`${name} in ${from} does not match its hash`);
      continue;
    }
    const target = join(to, name);
    if (existsSync(target)) {
      if (isFileWithHash(target, hex)) report.present.push(name);
      else report.problems.push(`${name} in ${to} does not match its hash (not overwritten)`);
      continue;
    }
    // Copy under a temporary name and check it, so a crash or a bad copy never leaves a file under the final name.
    const temp = `${target}.${process.pid}.tmp`;
    try {
      copyFileSync(join(from, name), temp);
      if (!isFileWithHash(temp, hex)) throw new Error('the copy does not match its hash');
      renameSync(temp, target);
      report.copied.push(name);
    } catch (error) {
      rmSync(temp, { force: true });
      report.problems.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return report;
}
