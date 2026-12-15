// Validator for a data folder (F-001-T03). Layout under the root:
//   blueprints/<id>/blueprint.json
//   blueprints/<id>/<version>/version.json and bom.json (wiring.json, layout.json and aero/ optional)
//   parts/<id>/part.json            (one library for every blueprint)
//   machines/<id>/machine.json, tools/<id>/tool.json, workflows/<id>/workflow.json   (milling profiles)
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { checkAero } from './aero.ts';

import {
  parseBlueprint,
  parseBom,
  parseLayout,
  parseMachine,
  parsePart,
  parseTool,
  parseVersion,
  parseWiring,
  parseWorkflow,
  splitPartRef,
  type Bom,
  type Part,
  type Problems,
  type Result,
} from './schemas.ts';

function dirs(path: string): string[] {
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

// Reads and parses one JSON file; a missing or malformed file is a problem, not a throw.
function load<T>(
  file: string,
  label: string,
  parse: (input: unknown) => Result<T>,
  problems: Problems,
): { value?: T; bytes?: Buffer } {
  if (!existsSync(file)) {
    problems.push(`${label}: file is missing`);
    return {};
  }
  const bytes = readFileSync(file);
  let json: unknown;
  try {
    json = JSON.parse(bytes.toString('utf8'));
  } catch {
    problems.push(`${label}: not valid JSON`);
    return {};
  }
  const result = parse(json);
  if (!result.ok) {
    for (const problem of result.problems) problems.push(`${label}: ${problem}`);
    return { bytes };
  }
  return { value: result.value, bytes };
}

export function sha256Of(bytes: Buffer): string {
  return `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
}

// Checks every printed row against the parts library.
function checkBomParts(bom: Bom, parts: Map<string, Part>, label: string, problems: Problems): void {
  bom.rows.forEach((row, i) => {
    if (row.kind !== 'printed') return;
    const { id, revision } = splitPartRef(row.part);
    const part = parts.get(id);
    if (!part) {
      problems.push(`${label}: rows[${i}].part: unknown part "${id}"`);
    } else if (revision > part.revisions.length) {
      problems.push(`${label}: rows[${i}].part: part "${id}" has no revision ${revision}`);
    } else if (part.process === 'milled') {
      problems.push(`${label}: rows[${i}].part: part "${id}" is milled, not printed`);
    }
  });
}

// Returns every problem found under `root`; an empty list means the folder is valid.
export function validateFolder(root: string): Problems {
  const problems: Problems = [];
  // A wrong path in the data repository's CI must fail, not pass as an empty folder.
  if (!existsSync(join(root, 'parts')) && !existsSync(join(root, 'blueprints'))) {
    return [`${root}: no parts/ or blueprints/ folder here`];
  }

  const parts = new Map<string, Part>();
  for (const id of dirs(join(root, 'parts'))) {
    const label = `parts/${id}/part.json`;
    const { value } = load(join(root, 'parts', id, 'part.json'), label, parsePart, problems);
    if (!value) continue;
    if (value.id !== id) problems.push(`${label}: id "${value.id}" must match the folder "${id}"`);
    parts.set(id, value);
  }

  const machines = new Set<string>();
  for (const id of dirs(join(root, 'machines'))) {
    const label = `machines/${id}/machine.json`;
    const { value } = load(join(root, 'machines', id, 'machine.json'), label, parseMachine, problems);
    if (!value) continue;
    if (value.id !== id) problems.push(`${label}: id "${value.id}" must match the folder "${id}"`);
    machines.add(id);
  }
  const tools = new Set<string>();
  for (const id of dirs(join(root, 'tools'))) {
    const label = `tools/${id}/tool.json`;
    const { value } = load(join(root, 'tools', id, 'tool.json'), label, parseTool, problems);
    if (!value) continue;
    if (value.id !== id) problems.push(`${label}: id "${value.id}" must match the folder "${id}"`);
    tools.add(id);
  }
  for (const id of dirs(join(root, 'workflows'))) {
    const label = `workflows/${id}/workflow.json`;
    const { value } = load(join(root, 'workflows', id, 'workflow.json'), label, parseWorkflow, problems);
    if (!value) continue;
    if (value.id !== id) problems.push(`${label}: id "${value.id}" must match the folder "${id}"`);
    if (!machines.has(value.machine)) problems.push(`${label}: machine: unknown machine "${value.machine}"`);
    value.steps.forEach((step, i) => {
      if (!tools.has(step.tool)) problems.push(`${label}: steps[${i}].tool: unknown tool "${step.tool}"`);
    });
  }

  for (const id of dirs(join(root, 'blueprints'))) {
    const base = join(root, 'blueprints', id);
    const label = `blueprints/${id}/blueprint.json`;
    const { value } = load(join(base, 'blueprint.json'), label, parseBlueprint, problems);
    if (value && value.id !== id) {
      problems.push(`${label}: id "${value.id}" must match the folder "${id}"`);
    }

    for (const versionDir of dirs(base)) {
      const versionLabel = `blueprints/${id}/${versionDir}/version.json`;
      const bomLabel = `blueprints/${id}/${versionDir}/bom.json`;
      const version = load(join(base, versionDir, 'version.json'), versionLabel, parseVersion, problems);
      const bom = load(join(base, versionDir, 'bom.json'), bomLabel, parseBom, problems);
      if (version.value && `v${version.value.id}` !== versionDir) {
        problems.push(`${versionLabel}: id "${version.value.id}" must match the folder "${versionDir}" (v<id>)`);
      }
      if (value?.versions && version.value && !value.versions.includes(version.value.id)) {
        problems.push(`${label}: versions does not list "${version.value.id}"`);
      }
      if (bom.value) checkBomParts(bom.value, parts, bomLabel, problems);
      // A row's positions are the version's motor positions (m1…m4).
      bom.value?.rows.forEach((row, i) => {
        if (row.kind !== 'printed' || !row.positions) return;
        const known = version.value?.positions ?? [];
        for (const position of row.positions)
          if (!known.includes(position))
            problems.push(`${bomLabel}: rows[${i}].positions: "${position}" is not in version.json positions`);
      });
      // The drawing files are optional; when present they must parse and agree (F-005-T01).
      const dir = join(base, versionDir);
      const wiringLabel = `blueprints/${id}/${versionDir}/wiring.json`;
      const layoutLabel = `blueprints/${id}/${versionDir}/layout.json`;
      const wiring = existsSync(join(dir, 'wiring.json'))
        ? load(join(dir, 'wiring.json'), wiringLabel, parseWiring, problems).value
        : undefined;
      const layout = existsSync(join(dir, 'layout.json'))
        ? load(join(dir, 'layout.json'), layoutLabel, parseLayout, problems).value
        : undefined;
      if (layout && !existsSync(join(dir, 'wiring.json'))) {
        problems.push(`${layoutLabel}: wiring.json is missing`);
      }
      if (layout && wiring) {
        const known = new Set(wiring.parts.map((part) => part.id));
        layout.stacks.forEach((stack, i) => {
          for (const part of stack.parts)
            if (!known.has(part)) problems.push(`${layoutLabel}: stacks[${i}].parts: "${part}" is not in wiring.json`);
        });
      }
      // F-007-T02: the aero results note must come from the current aero/ files.
      problems.push(...checkAero(dir, `blueprints/${id}/${versionDir}`));
      // Q2: a frozen version rejects any change to its BOM.
      if (version.value?.status === 'frozen' && bom.bytes) {
        if (sha256Of(bom.bytes) !== version.value.bomSha256) {
          problems.push(`${bomLabel}: changed after version ${versionDir} was frozen`);
        }
      }
    }
  }
  return problems;
}
