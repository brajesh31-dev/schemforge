// Command: node src/diyfpv-cli.ts <saved page.html> <version folder> [--motors <x>,<y>]
// Writes wiring.json (and layout.json with --motors, the frame's motor offsets in millimetres) into
// the version folder, after both pass the validator; exit 1 and the problems on stderr otherwise.
// A symbolic link as the folder or as a file to write is refused, never followed.
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { importDiyfpv, motorLayout } from './diyfpv.ts';
import { parseLayout, parseWiring } from './schemas.ts';

const [page, folder, flag, motors] = process.argv.slice(2);
const offsets = motors?.split(',').map(Number) ?? [];
if (!page || !folder || (flag !== undefined && (flag !== '--motors' || offsets.length !== 2))) {
  console.error('usage: node src/diyfpv-cli.ts <saved page.html> <version folder> [--motors <x>,<y>]');
  process.exit(2);
}

const { wiring, skipped } = importDiyfpv(readFileSync(page, 'utf8'));
for (const line of skipped) console.error(`skipped ${line}`);
const outputs: [string, unknown, { ok: boolean; problems?: string[] }][] = [
  ['wiring.json', wiring, parseWiring(wiring)],
];
if (flag) {
  const layout = motorLayout(offsets[0]!, offsets[1]!);
  outputs.push(['layout.json', layout, parseLayout(layout)]);
}
const isLink = (path: string): boolean => lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink() ?? false;
const problems = outputs.flatMap(([name, , result]) => (result.problems ?? []).map((p) => `${name}: ${p}`));
for (const path of [folder, ...outputs.map(([name]) => join(folder, name))]) {
  if (isLink(path)) problems.push(`${path}: a symbolic link, not followed`);
}
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
mkdirSync(folder, { recursive: true });
for (const [name, value] of outputs) writeFileSync(join(folder, name), `${JSON.stringify(value, null, 2)}\n`);
const pads = wiring.parts.reduce((sum, part) => sum + part.pads.length, 0);
console.log(
  `wiring.json: ${wiring.parts.length} parts, ${pads} pads, ${wiring.wires.length} wires (${skipped.length} skipped)` +
    (flag ? '; layout.json: m1 to m4' : '; no layout.json: the page holds no frame (pass --motors <x>,<y>)'),
);
