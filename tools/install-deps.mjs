// F-108-T02: install dependencies in a worktree with `npm ci`, never through a linked node_modules. A link shares
// another checkout's install: a different lockfile on this branch then runs against the wrong packages, and `npm ci`
// here would delete the other checkout's modules. It works from the project root (the folder above tools/), wherever
// it is started. `--prefer-offline` installs from the npm cache when it can, so a fresh worktree is quick (F-117-T01).
import { existsSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// F-147-T03: refuse below disk.minFreeGB of free space (tools/worktree-sweep.mjs, when the project has it).
async function diskRoom() {
  const sweep = new URL('./worktree-sweep.mjs', import.meta.url);
  if (!existsSync(sweep)) return true;
  try {
    const d = (await import(sweep)).diskCheck(root);
    if (!d.ok) console.error(d.message);
    return d.ok;
  } catch (e) {
    console.error(e.message);
    return false;
  }
}
let linked = false;
try {
  linked = lstatSync(join(root, 'node_modules')).isSymbolicLink();
} catch {
  // no node_modules yet
}
if (linked) {
  console.error(
    'node_modules is a link to another checkout: each worktree installs its own. Remove the link only (`rm node_modules`; on Windows `rmdir node_modules`), then run `npm run deps:install` again.',
  );
  process.exitCode = 1;
} else if (!existsSync(join(root, 'package-lock.json'))) {
  console.error('No package-lock.json in the project root: `npm ci` needs one. Commit the lockfile, then run again.');
  process.exitCode = 1;
} else if (!(await diskRoom())) {
  process.exitCode = 1;
} else {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['ci', '--prefer-offline', '--no-audit', '--no-fund'], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  process.exitCode = r.status ?? 1;
}
