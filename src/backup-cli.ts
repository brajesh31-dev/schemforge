// Command: node src/backup-cli.ts backup|restore <files-folder> <off-host-folder>
// backup copies the files folder to the off-host folder; restore copies it back. Exit 1 and the problems
// on stderr when any file fails its hash check.
import { copyFiles } from './backup.ts';

const [mode, filesRoot, offHost] = process.argv.slice(2);
if ((mode !== 'backup' && mode !== 'restore') || !filesRoot || !offHost) {
  console.error('usage: node src/backup-cli.ts backup|restore <files-folder> <off-host-folder>');
  process.exit(2);
}
const report = mode === 'backup' ? copyFiles(filesRoot, offHost) : copyFiles(offHost, filesRoot, { create: true });
console.log(
  `${mode}: ${report.copied.length} copied, ${report.present.length} already there and checked, ${report.skipped.length} skipped`,
);
for (const name of report.skipped) console.log(`skipped (not a stored file): ${name}`);
if (report.problems.length > 0) {
  for (const problem of report.problems) console.error(problem);
  console.error(`${report.problems.length} problem(s)`);
  process.exit(1);
}
