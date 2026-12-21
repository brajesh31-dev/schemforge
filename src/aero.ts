// Aerodynamic results of a version's vortex-lattice model (F-007-T02). A version folder may hold `aero/` with an AVL
// model and `aero/inputs.json`; `node src/aero-cli.ts <version folder>` runs AVL and writes `notes/aero-results.md`:
// the inputs, the trimmed cruise point, the neutral point and static margin, and CL, CD and CM over alpha. The note
// carries the hash of every file in `aero/`, and the validator fails when they differ, so a change to the planform,
// the airfoils or the inputs needs a rerun.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { parseAeroInputs, type AeroInputs, type Problems } from './schemas.ts';

export const RESULTS_NOTE = 'notes/aero-results.md';
export const ALPHAS = [-4, -2, 0, 2, 4, 6, 8, 10, 12];
export const AIR_DENSITY = 1.225; // kg/m³, sea level
const GRAVITY = 9.81;
const HASH_LINE = /^<!-- aero inputs (sha256:[0-9a-f]{64}) -->$/m;

const TEXT = /\.(avl|dat|json)$/i;

// One hash over every file in `aero/` and its subfolders (everything the run copies for AVL), by path then bytes;
// text files with CRLF line ends hash as LF, so a Windows checkout matches. A symlink or other non-regular file
// throws: the run would follow it, the hash could not cover it.
export function aeroInputsHash(aeroDir: string): string {
  const hash = createHash('sha256');
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) files.push(relative(aeroDir, path).split(sep).join('/'));
      else
        throw new Error(
          `aero/${relative(aeroDir, path).split(sep).join('/')}: not a regular file (symlinks are refused)`,
        );
    }
  };
  walk(aeroDir);
  for (const name of files.sort()) {
    let bytes = readFileSync(join(aeroDir, name));
    if (TEXT.test(name)) bytes = Buffer.from(bytes.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');
    hash.update(`${name}\0${bytes.length}\0`).update(bytes);
  }
  return `sha256:${hash.digest('hex')}`;
}

// Reads and checks `aero/inputs.json`; the problems carry `label`.
export function readAeroInputs(aeroDir: string, label: string): { inputs?: AeroInputs; problems: Problems } {
  const file = join(aeroDir, 'inputs.json');
  if (!existsSync(file)) return { problems: [`${label}inputs.json: file is missing`] };
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return { problems: [`${label}inputs.json: not valid JSON`] };
  }
  const parsed = parseAeroInputs(json);
  if (!parsed.ok) return { problems: parsed.problems.map((problem) => `${label}inputs.json: ${problem}`) };
  if (!existsSync(join(aeroDir, parsed.value.model)))
    return { problems: [`${label}inputs.json: model: "${parsed.value.model}" is not in aero/`] };
  return { inputs: parsed.value, problems: [] };
}

export type Reference = { sref: number; cref: number; bref: number };

// The AVL header after the title: Mach, symmetry, Sref Cref Bref, Xref Yref Zref, then an optional CDp line.
// Returns the model with Xref set to the CG and CDp set to `cd0`, and the reference area, chord and span.
export function setReference(avl: string, cgXm: number, cd0: number): { avl: string; reference: Reference } {
  const lines = avl.split('\n');
  const data: number[] = [];
  for (let i = 1; i < lines.length && data.length < 5; i++) {
    const text = lines[i].trim();
    if (text === '' || text.startsWith('#') || text.startsWith('!')) continue;
    data.push(i);
  }
  if (data.length < 5) throw new Error('AVL model: header incomplete');
  const [sref, cref, bref] = lines[data[2]].trim().split(/\s+/).map(Number);
  const [, yref, zref] = lines[data[3]].trim().split(/\s+/);
  lines[data[3]] = `${cgXm} ${yref} ${zref}`;
  const hasCdp = /^[-+.\d][^\s]*$/.test(lines[data[4]].trim());
  if (hasCdp) lines[data[4]] = `${cd0}`;
  else lines.splice(data[3] + 1, 0, `${cd0}`);
  return { avl: lines.join('\n'), reference: { sref, cref, bref } };
}

// The keystrokes for one AVL session: a polar point at `alpha`, or the cruise trim (alpha from CL, first control
// for zero pitching moment) with the stability derivatives for the neutral point.
export function avlSession(run: { alpha: number } | { cl: number }): string {
  if ('alpha' in run) return `oper\na a ${run.alpha}\nx\n\nquit\n`;
  return `oper\na c ${run.cl}\nd1 pm 0\nx\nst\n\n\nquit\n`;
}

export type AvlCase = {
  alpha: number;
  cl: number;
  cd: number;
  cdi: number;
  cm: number;
  elevator: number;
  xnp?: number;
};

// The model's first control (AVL's d1), which the cruise trim moves: the line after the first CONTROL keyword.
export function firstControl(avl: string): string {
  const lines = avl.split('\n').filter((line) => !/^\s*([#!]|$)/.test(line));
  const at = lines.findIndex((line) => /^\s*CONT/i.test(line));
  if (at < 0 || at + 1 >= lines.length) throw new Error('AVL model: no CONTROL to trim with');
  return lines[at + 1].trim().split(/\s+/)[0];
}

// The last value AVL printed for each quantity in a session's screen output; `control` is the trim control's name.
export function parseAvlOutput(text: string, control: string): AvlCase {
  const last = (re: RegExp): number | undefined => {
    const all = [...text.matchAll(re)];
    return all.length ? Number(all[all.length - 1][1]) : undefined;
  };
  const num = '(-?\\d+\\.\\d+(?:E[-+]\\d+)?)';
  const found = {
    alpha: last(new RegExp(`Alpha =\\s+${num}`, 'g')),
    cl: last(new RegExp(`CLtot =\\s+${num}`, 'g')),
    cd: last(new RegExp(`CDtot =\\s+${num}`, 'g')),
    cdi: last(new RegExp(`CDind =\\s*${num}`, 'g')),
    cm: last(new RegExp(`Cmtot =\\s+${num}`, 'g')),
    elevator: last(new RegExp(`^\\s+${control.replace(/[^\w]/g, '\\$&')}\\s+=\\s+${num}\\s*$`, 'gm')),
  };
  for (const [key, value] of Object.entries(found)) {
    if (value === undefined || Number.isNaN(value)) throw new Error(`AVL output: no ${key}`);
  }
  const xnp = last(new RegExp(`Xnp =\\s+${num}`, 'g'));
  return { ...(found as Omit<AvlCase, 'xnp'>), ...(xnp === undefined ? {} : { xnp }) };
}

// The lift coefficient that holds the weight at the cruise speed.
export function cruiseCl(inputs: AeroInputs, sref: number): number {
  return (2 * inputs.massKg * GRAVITY) / (AIR_DENSITY * inputs.speedMs ** 2 * sref);
}

const mm = (m: number): string => `${Math.round(m * 1000)} mm`;
const fixed = (value: number, digits: number): string => value.toFixed(digits).replace(/^-(0\.0*)$/, '$1');

// F-020-T01: plausible ranges, wide enough to flag only a unit slip (kg for g, mm for m), never a real design;
// sources in docs/work/records/F-020.md. The command prints the warnings and still runs.
export const WING_LOADING_G_DM2 = { min: 5, max: 200 };
export const STATIC_MARGIN_PCT = { min: 0, max: 30 };

// Mass against the reference area (wing loading), and, once AVL gave the neutral point, the CG against the reference
// chord (static margin).
export function plausibilityWarnings(inputs: AeroInputs, reference: Reference, xnp?: number): string[] {
  const warnings: string[] = [];
  const usable = (value: number): boolean => Number.isFinite(value) && value > 0;
  const missing = 'reference area or chord missing';
  const loading = (inputs.massKg * 1000) / (reference.sref * 100);
  if (!usable(reference.sref)) warnings.push(`warning: cannot check wing loading: ${missing}`);
  else if (loading < WING_LOADING_G_DM2.min || loading > WING_LOADING_G_DM2.max)
    warnings.push(
      `warning: massKg ${inputs.massKg} on ${reference.sref} m² is a wing loading of ${fixed(loading, 1)} g/dm², ` +
        `outside ${WING_LOADING_G_DM2.min}-${WING_LOADING_G_DM2.max} g/dm²: check the mass is in kg`,
    );
  if (xnp !== undefined && !usable(reference.cref)) warnings.push(`warning: cannot check static margin: ${missing}`);
  else if (xnp !== undefined) {
    const margin = ((xnp - inputs.cgXm) / reference.cref) * 100;
    if (margin < STATIC_MARGIN_PCT.min || margin > STATIC_MARGIN_PCT.max)
      warnings.push(
        `warning: cgXm ${inputs.cgXm} gives a static margin of ${fixed(margin, 1)}% of the ${reference.cref} m ` +
          `chord, outside ${STATIC_MARGIN_PCT.min}-${STATIC_MARGIN_PCT.max}%: check the CG is in metres from the model's origin`,
      );
  }
  return warnings;
}

export function summaryLine(inputs: AeroInputs, reference: Reference, cruise: AvlCase): string {
  const xnp = cruise.xnp as number;
  const margin = ((xnp - inputs.cgXm) / reference.cref) * 100;
  return (
    `Neutral point ${mm(xnp)}, CG ${mm(inputs.cgXm)}, static margin ${fixed(margin, 1)}% of the mean chord; ` +
    `cruise ${inputs.speedMs} m/s: CL ${fixed(cruise.cl, 3)} at α ${fixed(cruise.alpha, 1)}°, ` +
    `elevons ${cruise.elevator >= 0 ? '+' : ''}${fixed(cruise.elevator, 1)}°, CD ${fixed(cruise.cd, 4)}, ` +
    `L/D ${fixed(cruise.cl / cruise.cd, 1)}.`
  );
}

export function aeroNote(args: {
  hash: string;
  inputs: AeroInputs;
  reference: Reference;
  cruise: AvlCase;
  polar: AvlCase[];
}): string {
  const { hash, inputs, reference, cruise, polar } = args;
  const xnp = cruise.xnp as number;
  const margin = ((xnp - inputs.cgXm) / reference.cref) * 100;
  const lines = [
    '# Aerodynamic results (AVL)',
    '',
    `<!-- aero inputs ${hash} -->`,
    '',
    'Written by `node src/aero-cli.ts <version folder>` (brajesh31-dev/schemforge, F-007-T02) from `../aero/`. Do not edit:',
    'rerun it when a file in `aero/` changes (planform, airfoils or inputs); the validator fails until then.',
    '',
    `**Summary:** ${summaryLine(inputs, reference, cruise)}`,
    '',
    ...(inputs.assumptions ? [`**Assumed until measured:** ${inputs.assumptions}`, ''] : []),
    '## Inputs',
    '',
    '| Input | Value |',
    '|---|---|',
    `| Model | \`${inputs.model}\` |`,
    `| Reference area, mean chord, span | ${reference.sref} m², ${reference.cref} m, ${reference.bref} m |`,
    `| Mass | ${inputs.massKg} kg |`,
    `| Cruise speed | ${inputs.speedMs} m/s |`,
    `| CG (moment reference), X from the model's origin | ${mm(inputs.cgXm)} |`,
    `| Profile drag CD0, added to every case | ${inputs.cd0} |`,
    `| Air density | ${AIR_DENSITY} kg/m³ (sea level) |`,
    '',
    '## Cruise (trimmed: lift equals weight, pitching moment zero by the elevons)',
    '',
    '| CL | α | Elevons (+ trailing edge down) | CD | L/D | Neutral point | Static margin |',
    '|---|---|---|---|---|---|---|',
    `| ${fixed(cruise.cl, 3)} | ${fixed(cruise.alpha, 2)}° | ${fixed(cruise.elevator, 2)}° | ${fixed(cruise.cd, 4)} | ` +
      `${fixed(cruise.cl / cruise.cd, 1)} | ${mm(xnp)} | ${fixed(margin, 1)}% |`,
    '',
    '## Polar (elevons neutral, CM about the CG)',
    '',
    '| α (°) | CL | CD | CDi | CM | L/D |',
    '|---|---|---|---|---|---|',
    ...polar.map(
      (row) =>
        `| ${fixed(row.alpha, 0)} | ${fixed(row.cl, 3)} | ${fixed(row.cd, 4)} | ${fixed(row.cdi, 4)} | ` +
        `${fixed(row.cm, 4)} | ${fixed(row.cl / row.cd, 1)} |`,
    ),
    '',
    '## Limits',
    '',
    'Vortex lattice: thin surfaces and attached flow. No stall, so the high-α rows overstate lift; drag is the induced',
    'drag plus the constant CD0. Full airflow simulation (CFD) is not here: it is an idea (coordinator `docs/ideas`).',
    '',
  ];
  return lines.join('\n');
}

// A version with `aero/` needs valid inputs and a results note written from the current `aero/` files.
export function checkAero(versionDir: string, label: string): Problems {
  const aeroDir = join(versionDir, 'aero');
  if (!existsSync(aeroDir)) return [];
  const { problems } = readAeroInputs(aeroDir, `${label}/aero/`);
  if (problems.some((problem) => problem.endsWith('not valid JSON'))) return problems;
  let hash: string | undefined;
  let refused: string | undefined;
  try {
    hash = aeroInputsHash(aeroDir);
  } catch (error) {
    refused = `${label}/${(error as Error).message}`;
  }
  const note = join(versionDir, RESULTS_NOTE);
  if (!existsSync(note)) {
    problems.push(`${label}/${RESULTS_NOTE}: file is missing (run node src/aero-cli.ts)`);
  } else if (hash && readFileSync(note, 'utf8').match(HASH_LINE)?.[1] !== hash) {
    problems.push(
      `${label}/${RESULTS_NOTE}: aero/ changed since the results were written (rerun node src/aero-cli.ts)`,
    );
  }
  if (refused) problems.push(refused);
  return problems;
}
