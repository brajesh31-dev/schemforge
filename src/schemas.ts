// Schemas of the blueprint folder format (F-001-T03): each `parse*` checks one parsed JSON value
// and returns the typed value or the list of problems, each prefixed with its JSON path.

export type Problems = string[];
export type Result<T> = { ok: true; value: T } | { ok: false; problems: Problems };

export type Blueprint = { schema: 1; id: string; name: string; description?: string; versions?: string[] };
export type VersionStatus = 'draft' | 'frozen';
export type Version = {
  schema: 1;
  id: string;
  status: VersionStatus;
  positions?: string[];
  bomSha256?: string;
  notes?: string;
};
// Q3: an `fpv` or `rc` row is checked against FPVBuddy's spares; any other row carries its own `owned` count.
export type BoughtCategory = 'fpv' | 'rc' | 'other';
export type BomRow =
  | { kind: 'printed'; part: string; qty: number; positions?: string[] }
  | { kind: 'bought'; model: string; qty: number; category?: BoughtCategory; owned?: number };
export type Bom = { schema: 1; rows: BomRow[] };
export type PartFile = { sha256: string; name: string };
export type PartProcess = 'printed' | 'milled';
// A parametric part (F-006-T01): `source` is the build123d model (a Python file in the files folder) and
// `parameters` its named dimensions in millimetres; the revision's files hold its STL, 3MF and STEP exports.
export type PartModel = { source: PartFile; parameters: Record<string, number> };
export type PartRevision = {
  revision: number;
  files: PartFile[];
  material?: string;
  // The slicer profile a printed revision is printed with, by name (F-002-T04).
  printProfile?: string;
  cutFile?: PartFile;
  model?: PartModel;
  // Free text about how the revision is made, such as a milled plate's drills and end mill (F-008-T03).
  notes?: string;
};
// `process` absent means printed; a milled part's every revision names its cut file (DXF or SVG). A milled
// revision with a model (a code-CAD plate, F-008-T03) holds the cut file among its exports.
// `side` absent means the part has no side; a left or right part names it (F-002-T04).
export type PartSide = 'left' | 'right';
export type Part = {
  schema: 1;
  id: string;
  name: string;
  process?: PartProcess;
  side?: PartSide;
  revisions: PartRevision[];
};
// Milling profiles (F-008-T01), data in blueprints-data: machines/<id>/machine.json,
// tools/<id>/tool.json and workflows/<id>/workflow.json.
export type Machine = { schema: 1; id: string; name: string; workAreaMm: { x: number; y: number; z: number } };
export type ToolKind = 'end-mill' | 'drill' | 'v-bit';
export type Tool = { schema: 1; id: string; name: string; kind: ToolKind; diameterMm: number };
export type WorkflowStep = { name: string; operation: 'drill' | 'cut'; tool: string };
export type Workflow = {
  schema: 1;
  id: string;
  name: string;
  machine: string;
  material: string;
  steps: WorkflowStep[];
};

// A version's vortex-lattice run inputs (F-007-T02), `aero/inputs.json`: the AVL model file in `aero/`, the mass,
// the cruise speed, the CG (X in the model's axes, metres), the profile drag added to every case, and which of them
// are assumed until measured.
export type AeroInputs = {
  schema: 1;
  model: string;
  massKg: number;
  speedMs: number;
  cgXm: number;
  cd0: number;
  assumptions?: string;
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// The designer's version id (`5.1`); its folder is `v<id>` (`v5.1`), as the evaluation's worked example shows.
const VERSION_ID = /^\d+(?:\.\d+)*$/;
// A file's plain name: no folder, no `..`.
const FILE_NAME = /^(?!\.\.?$)[^/\\]+$/;
const SHA256 = /^sha256:[0-9a-f]{64}$/;
// A milled part's cut file is a DXF or an SVG.
const CUT_FILE_NAME = /^(?!\.\.?$)[^/\\]+\.(?:dxf|svg)$/i;
// A model source is a Python file; a parameter is named as a Python variable is.
const MODEL_FILE_NAME = /^(?!\.\.?$)[^/\\]+\.py$/i;
const PARAMETER_NAME = /^[a-z][a-z0-9_]*$/;
const AVL_FILE_NAME = /^(?!\.\.?$)[^/\\]+\.avl$/;
const MODEL_EXPORTS = ['stl', '3mf', 'step'];
const PART_REF = /^([a-z0-9]+(?:-[a-z0-9]+)*)@([1-9]\d*)$/;

type Obj = Record<string, unknown>;

function isObject(value: unknown): value is Obj {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finish<T>(problems: Problems, value: unknown): Result<T> {
  return problems.length === 0 ? { ok: true, value: value as T } : { ok: false, problems };
}

// Checks the object's own keys: every required one present, no key outside required and optional.
function checkKeys(value: Obj, path: string, required: string[], optional: string[], problems: Problems): void {
  for (const key of required) {
    if (!(key in value)) problems.push(`${path}${key}: required`);
  }
  for (const key of Object.keys(value)) {
    if (!required.includes(key) && !optional.includes(key)) {
      problems.push(`${path}${key}: unknown field`);
    }
  }
}

function checkString(value: Obj, key: string, path: string, problems: Problems, re?: RegExp): void {
  if (!(key in value)) return;
  const field = value[key];
  if (typeof field !== 'string' || field.trim() === '') {
    problems.push(`${path}${key}: must be a non-empty string`);
  } else if (re && !re.test(field)) {
    problems.push(`${path}${key}: "${field}" does not match ${re}`);
  }
}

function checkSchemaVersion(value: Obj, path: string, problems: Problems): void {
  if ('schema' in value && value.schema !== 1) problems.push(`${path}schema: must be 1`);
}

function checkQty(value: Obj, path: string, problems: Problems): void {
  if (!('qty' in value)) return;
  if (!Number.isInteger(value.qty) || (value.qty as number) < 1) {
    problems.push(`${path}qty: must be an integer of 1 or more`);
  }
}

// A non-empty list of distinct non-empty strings, each matching `re` when given.
function checkList(value: Obj, key: string, path: string, problems: Problems, re?: RegExp): void {
  if (!(key in value)) return;
  const list = value[key];
  if (
    !Array.isArray(list) ||
    list.length === 0 ||
    list.some((item) => typeof item !== 'string' || item.trim() === '' || (re !== undefined && !re.test(item))) ||
    new Set(list).size !== list.length
  ) {
    problems.push(`${path}${key}: must be a non-empty list of distinct names${re ? ` matching ${re}` : ''}`);
  }
}

export function parseBlueprint(input: unknown): Result<Blueprint> {
  if (!isObject(input)) return { ok: false, problems: ['blueprint.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'id', 'name'], ['description', 'versions'], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'id', '', problems, SLUG);
  checkString(input, 'name', '', problems);
  if ('description' in input) checkString(input, 'description', '', problems);
  checkList(input, 'versions', '', problems, VERSION_ID);
  return finish(problems, input);
}

export function parseVersion(input: unknown): Result<Version> {
  if (!isObject(input)) return { ok: false, problems: ['version.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'id', 'status'], ['bomSha256', 'notes', 'positions'], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'id', '', problems, VERSION_ID);
  if ('status' in input && input.status !== 'draft' && input.status !== 'frozen') {
    problems.push('status: must be "draft" or "frozen"');
  }
  checkString(input, 'bomSha256', '', problems, SHA256);
  if ('notes' in input) checkString(input, 'notes', '', problems);
  checkList(input, 'positions', '', problems);
  // Q2: a frozen version pins its BOM by hash, so a later change to bom.json is detectable.
  if (input.status === 'frozen' && !('bomSha256' in input)) {
    problems.push('bomSha256: required when status is "frozen"');
  }
  if (input.status === 'draft' && 'bomSha256' in input) {
    problems.push('bomSha256: only a frozen version has one');
  }
  return finish(problems, input);
}

export function parseBom(input: unknown): Result<Bom> {
  if (!isObject(input)) return { ok: false, problems: ['bom.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'rows'], [], problems);
  checkSchemaVersion(input, '', problems);
  if ('rows' in input) {
    if (!Array.isArray(input.rows)) {
      problems.push('rows: must be an array');
    } else {
      input.rows.forEach((row: unknown, i: number) => {
        const path = `rows[${i}].`;
        if (!isObject(row)) {
          problems.push(`rows[${i}]: must be an object`);
        } else if (row.kind === 'printed') {
          checkKeys(row, path, ['kind', 'part', 'qty'], ['positions'], problems);
          checkString(row, 'part', path, problems, PART_REF);
          checkQty(row, path, problems);
          checkList(row, 'positions', path, problems);
        } else if (row.kind === 'bought') {
          checkKeys(row, path, ['kind', 'model', 'qty'], ['category', 'owned'], problems);
          checkString(row, 'model', path, problems);
          checkQty(row, path, problems);
          if ('category' in row && !['fpv', 'rc', 'other'].includes(row.category as string)) {
            problems.push(`${path}category: must be "fpv", "rc" or "other"`);
          }
          if ('owned' in row) {
            if (!Number.isInteger(row.owned) || (row.owned as number) < 0) {
              problems.push(`${path}owned: must be an integer of 0 or more`);
            } else if (row.category === 'fpv' || row.category === 'rc') {
              problems.push(`${path}owned: only a row that is not "fpv" or "rc" has one`);
            }
          }
        } else {
          problems.push(`${path}kind: must be "printed" or "bought"`);
        }
      });
    }
  }
  return finish(problems, input);
}

// A revision with a model: a source, at least one named parameter, and an STL, a 3MF and a STEP among its files.
function checkModel(rev: Obj, path: string, milled: boolean, problems: Problems): void {
  const model = rev.model;
  const modelPath = `${path}model.`;
  if (!isObject(model)) {
    problems.push(`${path}model: must be an object`);
    return;
  }
  checkKeys(model, modelPath, ['source', 'parameters'], [], problems);
  if ('source' in model) {
    if (!isObject(model.source)) {
      problems.push(`${modelPath}source: must be an object`);
    } else {
      checkKeys(model.source, `${modelPath}source.`, ['sha256', 'name'], [], problems);
      checkString(model.source, 'sha256', `${modelPath}source.`, problems, SHA256);
      checkString(model.source, 'name', `${modelPath}source.`, problems, MODEL_FILE_NAME);
    }
  }
  if ('parameters' in model) {
    const params = model.parameters;
    if (!isObject(params) || Object.keys(params).length === 0) {
      problems.push(`${modelPath}parameters: must be an object with at least one named parameter`);
    } else {
      for (const [name, value] of Object.entries(params)) {
        if (!PARAMETER_NAME.test(name))
          problems.push(`${modelPath}parameters.${name}: name must match ${PARAMETER_NAME}`);
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          problems.push(`${modelPath}parameters.${name}: must be a number`);
        }
      }
    }
  }
  if (!Array.isArray(rev.files)) return;
  if (milled) {
    const cut = isObject(rev.cutFile) ? rev.cutFile.sha256 : undefined;
    if (!rev.files.some((file: unknown) => isObject(file) && file.sha256 === cut)) {
      problems.push(`${path}files: a milled model revision holds its cut file among its exports`);
    }
    return;
  }
  const exts = rev.files.map((file: unknown) =>
    isObject(file) && typeof file.name === 'string'
      ? file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase()
      : '',
  );
  for (const ext of MODEL_EXPORTS) {
    if (!exts.includes(ext)) problems.push(`${path}files: a model revision needs a .${ext} export`);
  }
}

export function parsePart(input: unknown): Result<Part> {
  if (!isObject(input)) return { ok: false, problems: ['part.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'id', 'name', 'revisions'], ['process', 'side'], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'id', '', problems, SLUG);
  checkString(input, 'name', '', problems);
  if ('process' in input && input.process !== 'printed' && input.process !== 'milled') {
    problems.push('process: must be "printed" or "milled"');
  }
  if ('side' in input && input.side !== 'left' && input.side !== 'right') {
    problems.push('side: must be "left" or "right"');
  }
  const milled = input.process === 'milled';
  if ('revisions' in input) {
    if (!Array.isArray(input.revisions) || input.revisions.length === 0) {
      problems.push('revisions: must be a non-empty array');
    } else {
      input.revisions.forEach((rev: unknown, i: number) => {
        const path = `revisions[${i}].`;
        if (!isObject(rev)) {
          problems.push(`revisions[${i}]: must be an object`);
          return;
        }
        checkKeys(
          rev,
          path,
          ['revision', 'files'],
          ['material', 'printProfile', 'cutFile', 'model', 'notes'],
          problems,
        );
        if ('model' in rev) checkModel(rev, path, milled, problems);
        if ('material' in rev) checkString(rev, 'material', path, problems);
        if ('notes' in rev) checkString(rev, 'notes', path, problems);
        if ('printProfile' in rev) checkString(rev, 'printProfile', path, problems);
        if (milled && 'printProfile' in rev) problems.push(`${path}printProfile: only a printed part has one`);
        if (milled && !('cutFile' in rev)) problems.push(`${path}cutFile: required for a milled part`);
        if (!milled && 'cutFile' in rev) problems.push(`${path}cutFile: only a milled part has one`);
        if ('cutFile' in rev) {
          if (!isObject(rev.cutFile)) {
            problems.push(`${path}cutFile: must be an object`);
          } else {
            checkKeys(rev.cutFile, `${path}cutFile.`, ['sha256', 'name'], [], problems);
            checkString(rev.cutFile, 'sha256', `${path}cutFile.`, problems, SHA256);
            checkString(rev.cutFile, 'name', `${path}cutFile.`, problems, CUT_FILE_NAME);
          }
        }
        // Revisions count up from 1 with no gap: a new upload is the next revision, never an overwrite.
        if ('revision' in rev && rev.revision !== i + 1) {
          problems.push(`${path}revision: must be ${i + 1} (revisions count up from 1)`);
        }
        if (!('files' in rev)) return;
        // An empty list is a revision with no file yet (a part the owner has no model of, such as a TPU protection).
        if (!Array.isArray(rev.files)) {
          problems.push(`${path}files: must be an array`);
          return;
        }
        rev.files.forEach((file: unknown, j: number) => {
          const filePath = `${path}files[${j}].`;
          if (!isObject(file)) {
            problems.push(`${path}files[${j}]: must be an object`);
            return;
          }
          checkKeys(file, filePath, ['sha256', 'name'], [], problems);
          checkString(file, 'sha256', filePath, problems, SHA256);
          checkString(file, 'name', filePath, problems, FILE_NAME);
        });
        const hashes = rev.files.map((file: unknown) => (isObject(file) ? file.sha256 : undefined));
        if (new Set(hashes).size !== hashes.length) problems.push(`${path}files: the same sha256 twice`);
      });
    }
  }
  return finish(problems, input);
}

function checkPositive(value: Obj, key: string, path: string, problems: Problems): void {
  if (!(key in value)) return;
  if (typeof value[key] !== 'number' || !Number.isFinite(value[key]) || value[key] <= 0) {
    problems.push(`${path}${key}: must be a number above 0`);
  }
}

export function parseMachine(input: unknown): Result<Machine> {
  if (!isObject(input)) return { ok: false, problems: ['machine.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'id', 'name', 'workAreaMm'], [], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'id', '', problems, SLUG);
  checkString(input, 'name', '', problems);
  if ('workAreaMm' in input) {
    const area = input.workAreaMm;
    if (!isObject(area)) {
      problems.push('workAreaMm: must be an object');
    } else {
      checkKeys(area, 'workAreaMm.', ['x', 'y', 'z'], [], problems);
      for (const axis of ['x', 'y', 'z']) checkPositive(area, axis, 'workAreaMm.', problems);
    }
  }
  return finish(problems, input);
}

export function parseTool(input: unknown): Result<Tool> {
  if (!isObject(input)) return { ok: false, problems: ['tool.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'id', 'name', 'kind', 'diameterMm'], [], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'id', '', problems, SLUG);
  checkString(input, 'name', '', problems);
  if ('kind' in input && input.kind !== 'end-mill' && input.kind !== 'drill' && input.kind !== 'v-bit') {
    problems.push('kind: must be "end-mill", "drill" or "v-bit"');
  }
  checkPositive(input, 'diameterMm', '', problems);
  return finish(problems, input);
}

export function parseWorkflow(input: unknown): Result<Workflow> {
  if (!isObject(input)) return { ok: false, problems: ['workflow.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'id', 'name', 'machine', 'material', 'steps'], [], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'id', '', problems, SLUG);
  checkString(input, 'name', '', problems);
  checkString(input, 'machine', '', problems, SLUG);
  checkString(input, 'material', '', problems);
  if ('steps' in input) {
    if (!Array.isArray(input.steps) || input.steps.length === 0) {
      problems.push('steps: must be a non-empty array');
    } else {
      input.steps.forEach((step: unknown, i: number) => {
        const path = `steps[${i}].`;
        if (!isObject(step)) {
          problems.push(`steps[${i}]: must be an object`);
          return;
        }
        checkKeys(step, path, ['name', 'operation', 'tool'], [], problems);
        checkString(step, 'name', path, problems);
        checkString(step, 'tool', path, problems, SLUG);
        if ('operation' in step && step.operation !== 'drill' && step.operation !== 'cut') {
          problems.push(`${path}operation: must be "drill" or "cut"`);
        }
      });
    }
  }
  return finish(problems, input);
}

// wiring.json (F-005-T01): the electronic parts, their pads, and the wires from pad to pad.
// The diagram (F-026-T01), each field optional: a pad's side of the board, its position in the part's
// drawing (x to the right, y down, as the source draws that side), and the colour and gauge of the wire
// soldered to it; a connector lists its pads left to right as that side is drawn.
export type WiringSide = 'front' | 'back';
export type WiringPad = {
  id: string;
  label: string;
  side?: WiringSide;
  x?: number;
  y?: number;
  wireColor?: string;
  awg?: number;
};
export type WiringConnector = { id: string; kind: string; side: WiringSide; pads: string[] };
export type WiringPart = { id: string; name: string; pads: WiringPad[]; connectors?: WiringConnector[] };
export type WiringWire = { from: string; to: string };
export type Wiring = { schema: 1; parts: WiringPart[]; wires: WiringWire[] };

// layout.json (F-005-T01): the top view. `positions` are the motors m1 to m4 in Betaflight order
// (m1 rear right, m2 front right, m3 rear left, m4 front left) with x, y in millimetres from the
// frame centre, in the aircraft (flight-controller) convention: x forward, y right, z down (owner
// 2026-12-14, "ok aircraft"; the top view stores no z); a stack lists wiring part ids from the bottom up.
export type LayoutPosition = { id: string; x: number; y: number };
export type LayoutStack = { id: string; parts: string[] };
export type Layout = { schema: 1; positions: LayoutPosition[]; stacks: LayoutStack[] };

const MOTOR_POSITIONS = ['m1', 'm2', 'm3', 'm4'];
// The quadrant of each motor in x forward, y right: [sign of x, sign of y].
const MOTOR_QUADRANTS: Record<string, [number, number]> = { m1: [-1, 1], m2: [1, 1], m3: [-1, -1], m4: [1, -1] };
const MOTOR_SIDES: Record<string, string> = { m1: 'rear right', m2: 'front right', m3: 'rear left', m4: 'front left' };

// A wire end: `<part id>.<pad id>`.
const PAD_REF = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.([a-z0-9]+(?:-[a-z0-9]+)*)$/;

function checkSide(value: Obj, path: string, problems: Problems): void {
  if ('side' in value && value.side !== 'front' && value.side !== 'back') {
    problems.push(`${path}side: must be "front" or "back"`);
  }
}

// A part's connectors: each lists pads of the part, on the connector's side, in no other connector, left to
// right: each pad has its x, and no pad is left of the one before it.
function checkConnectors(
  connectors: unknown,
  path: string,
  padSides: Map<string, unknown>,
  padXs: Map<string, unknown>,
  problems: Problems,
): void {
  if (!Array.isArray(connectors)) {
    problems.push(`${path}connectors: must be an array`);
    return;
  }
  const ids = new Set<string>();
  const used = new Set<string>();
  connectors.forEach((connector: unknown, i: number) => {
    const at = `${path}connectors[${i}].`;
    if (!isObject(connector)) {
      problems.push(`${path}connectors[${i}]: must be an object`);
      return;
    }
    checkKeys(connector, at, ['id', 'kind', 'side', 'pads'], [], problems);
    checkString(connector, 'id', at, problems, SLUG);
    checkString(connector, 'kind', at, problems);
    checkSide(connector, at, problems);
    checkList(connector, 'pads', at, problems, SLUG);
    if (typeof connector.id === 'string') {
      if (ids.has(connector.id)) problems.push(`${at}id: "${connector.id}" twice`);
      ids.add(connector.id);
    }
    if (!Array.isArray(connector.pads)) return;
    let previous: { pad: string; x: number } | undefined;
    for (const pad of connector.pads) {
      if (typeof pad !== 'string') continue;
      if (!padSides.has(pad)) {
        problems.push(`${at}pads: unknown pad "${pad}"`);
        continue;
      }
      if (padSides.get(pad) !== undefined && padSides.get(pad) !== connector.side) {
        problems.push(`${at}pads: "${pad}" is not on the ${String(connector.side)} side`);
      }
      if (used.has(pad)) problems.push(`${at}pads: "${pad}" is in another connector`);
      used.add(pad);
      const x = padXs.get(pad);
      if (!Number.isFinite(x)) {
        problems.push(`${at}pads: "${pad}" has no x, so its place left to right is unknown`);
        continue;
      }
      if (previous && (x as number) < previous.x) {
        problems.push(
          `${at}pads: "${pad}" (x ${String(x)}) is left of "${previous.pad}" (x ${previous.x}): list pads left to right`,
        );
      }
      previous = { pad, x: x as number };
    }
  });
}

export function parseWiring(input: unknown): Result<Wiring> {
  if (!isObject(input)) return { ok: false, problems: ['wiring.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'parts', 'wires'], [], problems);
  checkSchemaVersion(input, '', problems);
  const pads = new Set<string>();
  if ('parts' in input) {
    if (!Array.isArray(input.parts) || input.parts.length === 0) {
      problems.push('parts: must be a non-empty array');
    } else {
      const ids = new Set<string>();
      input.parts.forEach((part: unknown, i: number) => {
        const path = `parts[${i}].`;
        if (!isObject(part)) {
          problems.push(`parts[${i}]: must be an object`);
          return;
        }
        checkKeys(part, path, ['id', 'name', 'pads'], ['connectors'], problems);
        checkString(part, 'id', path, problems, SLUG);
        checkString(part, 'name', path, problems);
        if (typeof part.id === 'string') {
          if (ids.has(part.id)) problems.push(`${path}id: "${part.id}" twice`);
          ids.add(part.id);
        }
        if (!('pads' in part)) return;
        if (!Array.isArray(part.pads) || part.pads.length === 0) {
          problems.push(`${path}pads: must be a non-empty array`);
          return;
        }
        const padSides = new Map<string, unknown>();
        const padXs = new Map<string, unknown>();
        part.pads.forEach((pad: unknown, j: number) => {
          const padPath = `${path}pads[${j}].`;
          if (!isObject(pad)) {
            problems.push(`${path}pads[${j}]: must be an object`);
            return;
          }
          checkKeys(pad, padPath, ['id', 'label'], ['side', 'x', 'y', 'wireColor', 'awg'], problems);
          checkString(pad, 'id', padPath, problems, SLUG);
          checkString(pad, 'label', padPath, problems);
          checkSide(pad, padPath, problems);
          for (const axis of ['x', 'y']) {
            if (axis in pad && !Number.isFinite(pad[axis])) problems.push(`${padPath}${axis}: must be a number`);
          }
          checkString(pad, 'wireColor', padPath, problems);
          if ('awg' in pad && !(Number.isInteger(pad.awg) && (pad.awg as number) > 0)) {
            problems.push(`${padPath}awg: must be a whole number above 0`);
          }
          if (typeof pad.id === 'string') {
            if (padSides.has(pad.id)) problems.push(`${padPath}id: "${pad.id}" twice`);
            padSides.set(pad.id, pad.side);
            padXs.set(pad.id, pad.x);
            if (typeof part.id === 'string') pads.add(`${part.id}.${pad.id}`);
          }
        });
        if ('connectors' in part) checkConnectors(part.connectors, path, padSides, padXs, problems);
      });
    }
  }
  if ('wires' in input) {
    if (!Array.isArray(input.wires)) {
      problems.push('wires: must be an array');
    } else {
      const pairs = new Set<string>();
      input.wires.forEach((wire: unknown, i: number) => {
        const path = `wires[${i}].`;
        if (!isObject(wire)) {
          problems.push(`wires[${i}]: must be an object`);
          return;
        }
        checkKeys(wire, path, ['from', 'to'], [], problems);
        for (const end of ['from', 'to']) {
          checkString(wire, end, path, problems, PAD_REF);
          if (typeof wire[end] === 'string' && PAD_REF.test(wire[end]) && !pads.has(wire[end])) {
            problems.push(`${path}${end}: unknown pad "${wire[end]}"`);
          }
        }
        if (wire.from !== undefined && wire.from === wire.to) problems.push(`${path}to: a wire needs two pads`);
        // A wire has no direction: the same two pads, either way round, are one wire.
        if (typeof wire.from === 'string' && typeof wire.to === 'string') {
          const pair = [wire.from, wire.to].sort().join(' ');
          if (pairs.has(pair)) problems.push(`wires[${i}]: joins the same pads as an earlier wire`);
          pairs.add(pair);
        }
      });
    }
  }
  return finish(problems, input);
}

export function parseLayout(input: unknown): Result<Layout> {
  if (!isObject(input)) return { ok: false, problems: ['layout.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'positions', 'stacks'], [], problems);
  checkSchemaVersion(input, '', problems);
  if ('positions' in input) {
    if (!Array.isArray(input.positions) || input.positions.length !== MOTOR_POSITIONS.length) {
      problems.push('positions: must be an array of the four motors m1 to m4');
    } else {
      input.positions.forEach((position: unknown, i: number) => {
        const path = `positions[${i}].`;
        if (!isObject(position)) {
          problems.push(`positions[${i}]: must be an object`);
          return;
        }
        checkKeys(position, path, ['id', 'x', 'y'], [], problems);
        // Betaflight order: the list is m1, m2, m3, m4.
        if ('id' in position && position.id !== MOTOR_POSITIONS[i]) {
          problems.push(`${path}id: must be "${MOTOR_POSITIONS[i]}" (Betaflight order m1 to m4)`);
        }
        for (const axis of ['x', 'y']) {
          if (axis in position && !Number.isFinite(position[axis])) problems.push(`${path}${axis}: must be a number`);
        }
        const quadrant = MOTOR_QUADRANTS[MOTOR_POSITIONS[i]!]!;
        const { x, y } = position as { x?: unknown; y?: unknown };
        if (
          position.id === MOTOR_POSITIONS[i] &&
          Number.isFinite(x) &&
          Number.isFinite(y) &&
          (Math.sign(x as number) !== quadrant[0] || Math.sign(y as number) !== quadrant[1])
        ) {
          problems.push(
            `positions[${i}]: ${MOTOR_POSITIONS[i]} is ${MOTOR_SIDES[MOTOR_POSITIONS[i]!]}, so x must be ${quadrant[0] > 0 ? 'above' : 'below'} 0 and y ${quadrant[1] > 0 ? 'above' : 'below'} 0 (x forward, y right)`,
          );
        }
      });
    }
  }
  if ('stacks' in input) {
    if (!Array.isArray(input.stacks)) {
      problems.push('stacks: must be an array');
    } else {
      const ids = new Set<string>();
      input.stacks.forEach((stack: unknown, i: number) => {
        const path = `stacks[${i}].`;
        if (!isObject(stack)) {
          problems.push(`stacks[${i}]: must be an object`);
          return;
        }
        checkKeys(stack, path, ['id', 'parts'], [], problems);
        checkString(stack, 'id', path, problems, SLUG);
        if (typeof stack.id === 'string') {
          if (ids.has(stack.id)) problems.push(`${path}id: "${stack.id}" twice`);
          ids.add(stack.id);
        }
        checkList(stack, 'parts', path, problems, SLUG);
      });
    }
  }
  return finish(problems, input);
}

// Splits a printed row's `id@revision` reference.
export function splitPartRef(ref: string): { id: string; revision: number } {
  const match = PART_REF.exec(ref);
  if (!match) throw new Error(`not a part reference: ${ref}`);
  return { id: match[1]!, revision: Number(match[2]) };
}

export function parseAeroInputs(input: unknown): Result<AeroInputs> {
  if (!isObject(input)) return { ok: false, problems: ['inputs.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'model', 'massKg', 'speedMs', 'cgXm', 'cd0'], ['assumptions'], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'model', '', problems, AVL_FILE_NAME);
  for (const key of ['massKg', 'speedMs', 'cgXm', 'cd0']) checkPositive(input, key, '', problems);
  checkString(input, 'assumptions', '', problems);
  return finish(problems, input);
}
