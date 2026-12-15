// Command: node src/aero-cli.ts <version folder>   (F-007-T02)
// Runs AVL (the `avl` command on PATH) on the version's `aero/` model and writes `notes/aero-results.md`; prints the
// summary line. The model's own Xref and CDp are replaced, in a temporary copy, by the CG and CD0 of `aero/inputs.json`.
// Each AVL session stops after AVL_TIMEOUT_MS (default 120 s). A failure prints one plain message and exits 1.
// An implausible mass or CG (F-020-T01) prints a warning on stderr and the run goes on.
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
  plausibilityWarnings,
  parseAvlOutput,
  readAeroInputs,
  setReference,
  summaryLine,
} from './aero.ts';

const versionDir = process.argv[2];
if (!versionDir) {
  console.error('usage: node src/aero-cli.ts <version folder>');
  process.exit(2);
}
const aeroDir = join(versionDir, 'aero');
const { inputs, problems } = readAeroInputs(aeroDir, 'aero/');
if (!inputs) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
const timeout = Number(process.env.AVL_TIMEOUT_MS ?? 120_000);

// One AVL session; a missing command, a timeout or a failing exit throws a plain message.
function avlRun(work: string, model: string, session: string): string {
  const result = spawnSync('avl', [model], {
    cwd: work,
    input: session,
    encoding: 'utf8',
    timeout,
    maxBuffer: 16 << 20,
  });
  const code = (result.error as NodeJS.ErrnoException | undefined)?.code;
  if (code === 'ENOENT') throw new Error('avl not found on PATH; install AVL 3.40 or later');
  if (code === 'ETIMEDOUT') throw new Error(`avl stopped (${result.signal}) after ${timeout} ms`);
  if (result.error || result.signal) throw new Error(`avl stopped: ${result.error?.message ?? result.signal}`);
  if (result.status !== 0) {
    const tail = result.stderr.trim().split('\n').slice(-5).join('\n');
    throw new Error(`avl exited with status ${result.status}: ${tail}`);
  }
  return result.stdout;
}

const work = mkdtempSync(join(tmpdir(), 'blueprints-aero-'));
try {
  const hash = aeroInputsHash(aeroDir);
  const model = readFileSync(join(aeroDir, inputs.model), 'utf8');
  const { avl, reference } = setReference(model, inputs.cgXm, inputs.cd0);
  const control = firstControl(model);
  // F-020-T01: the mass warns before the runs, the CG once AVL gave the neutral point.
  const early = plausibilityWarnings(inputs, reference);
  for (const warning of early) console.error(warning);
  cpSync(aeroDir, work, { recursive: true });
  writeFileSync(join(work, inputs.model), avl);
  const run = (session: string): string => avlRun(work, inputs.model, session);
  const polar = ALPHAS.map((alpha) => parseAvlOutput(run(avlSession({ alpha })), control));
  const cruise = parseAvlOutput(run(avlSession({ cl: cruiseCl(inputs, reference.sref) })), control);
  if (cruise.xnp === undefined) throw new Error('AVL output: no neutral point');
  for (const warning of plausibilityWarnings(inputs, reference, cruise.xnp))
    if (!early.includes(warning)) console.error(warning);
  mkdirSync(join(versionDir, 'notes'), { recursive: true });
  writeFileSync(join(versionDir, RESULTS_NOTE), aeroNote({ hash, inputs, reference, cruise, polar }));
  console.log(summaryLine(inputs, reference, cruise));
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}
