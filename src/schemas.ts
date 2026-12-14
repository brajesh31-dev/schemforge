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
export type BomRow =
  { kind: 'printed'; part: string; qty: number; positions?: string[] } | { kind: 'bought'; model: string; qty: number };
export type Bom = { schema: 1; rows: BomRow[] };
export type PartFile = { sha256: string; name: string };
export type PartRevision = { revision: number; files: PartFile[]; material?: string };
export type Part = { schema: 1; id: string; name: string; revisions: PartRevision[] };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// The designer's version id (`5.1`); its folder is `v<id>` (`v5.1`), as the evaluation's worked example shows.
const VERSION_ID = /^\d+(?:\.\d+)*$/;
// A file's plain name: no folder, no `..`.
const FILE_NAME = /^(?!\.\.?$)[^/\\]+$/;
const SHA256 = /^sha256:[0-9a-f]{64}$/;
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
          checkKeys(row, path, ['kind', 'model', 'qty'], [], problems);
          checkString(row, 'model', path, problems);
          checkQty(row, path, problems);
        } else {
          problems.push(`${path}kind: must be "printed" or "bought"`);
        }
      });
    }
  }
  return finish(problems, input);
}

export function parsePart(input: unknown): Result<Part> {
  if (!isObject(input)) return { ok: false, problems: ['part.json: must be an object'] };
  const problems: Problems = [];
  checkKeys(input, '', ['schema', 'id', 'name', 'revisions'], [], problems);
  checkSchemaVersion(input, '', problems);
  checkString(input, 'id', '', problems, SLUG);
  checkString(input, 'name', '', problems);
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
        checkKeys(rev, path, ['revision', 'files'], ['material'], problems);
        if ('material' in rev) checkString(rev, 'material', path, problems);
        // Revisions count up from 1 with no gap: a new upload is the next revision, never an overwrite.
        if ('revision' in rev && rev.revision !== i + 1) {
          problems.push(`${path}revision: must be ${i + 1} (revisions count up from 1)`);
        }
        if (!('files' in rev)) return;
        if (!Array.isArray(rev.files) || rev.files.length === 0) {
          problems.push(`${path}files: must be a non-empty array`);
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

// Splits a printed row's `id@revision` reference.
export function splitPartRef(ref: string): { id: string; revision: number } {
  const match = PART_REF.exec(ref);
  if (!match) throw new Error(`not a part reference: ${ref}`);
  return { id: match[1]!, revision: Number(match[2]) };
}
