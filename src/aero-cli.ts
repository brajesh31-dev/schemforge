// Command: node src/aero-cli.ts <version folder>   (F-007-T02)
// Runs AVL (the `avl` command on PATH) on the version's `aero/` model and writes `notes/aero-results.md`; prints the
// summary line. The model's own Xref and CDp are replaced, in a temporary copy, by the CG and CD0 of `aero/inputs.json`.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  ALPHAS,
  RESULTS_NOTE,
  aeroInputsHash,
  aeroNote,
  avlSession,
  cruiseCl,
  firstControl,
  parseAvlOutput,
  setReference,
  summaryLine,
} from './aero.ts';
import { parseAeroInputs } from './schemas.ts';

const versionDir = process.argv[2];
if (!versionDir) {
  console.error('usage: node src/aero-cli.ts <version folder>');
  process.exit(2);
}
const aeroDir = join(versionDir, 'aero');
const parsed = parseAeroInputs(JSON.parse(readFileSync(join(aeroDir, 'inputs.json'), 'utf8')));
if (!parsed.ok) {
  for (const problem of parsed.problems) console.error(`aero/inputs.json: ${problem}`);
  process.exit(1);
}
const inputs = parsed.value;
const hash = aeroInputsHash(aeroDir);
const model = readFileSync(join(aeroDir, inputs.model), 'utf8');
const { avl, reference } = setReference(model, inputs.cgXm, inputs.cd0);
const control = firstControl(model);

const work = mkdtempSync(join(tmpdir(), 'blueprints-aero-'));
try {
  cpSync(aeroDir, work, { recursive: true });
  writeFileSync(join(work, inputs.model), avl);
  const run = (session: string): string => {
    const result = spawnSync('avl', [inputs.model], { cwd: work, input: session, encoding: 'utf8' });
    if (result.error) throw result.error;
    return result.stdout;
  };
  const polar = ALPHAS.map((alpha) => parseAvlOutput(run(avlSession({ alpha })), control));
  const cruise = parseAvlOutput(run(avlSession({ cl: cruiseCl(inputs, reference.sref) })), control);
  if (cruise.xnp === undefined) throw new Error('AVL output: no neutral point');
  mkdirSync(join(versionDir, 'notes'), { recursive: true });
  writeFileSync(join(versionDir, RESULTS_NOTE), aeroNote({ hash, inputs, reference, cruise, polar }));
  console.log(summaryLine(inputs, reference, cruise));
} finally {
  rmSync(work, { recursive: true, force: true });
}
