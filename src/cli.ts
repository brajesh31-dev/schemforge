// Command: node src/cli.ts <data-folder>   (exit 1 and the problems on stderr when invalid)
import { validateFolder } from './validate.ts';

const root = process.argv[2];
if (!root) {
  console.error('usage: node src/cli.ts <data-folder>');
  process.exit(2);
}
const problems = validateFolder(root);
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  console.error(`${problems.length} problem(s)`);
  process.exit(1);
}
console.log('valid');
