// The files folder and its write operations (F-003-T01). A file is stored as `<sha256>.<ext>` and never
// overwritten; upload and unlink are write tools that run only after an approval; bytes are removed
// only by a purge the owner approves on a card that lists what still refers to the file.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { parsePart, type Part, type PartFile } from './schemas.ts';

// What the owner sees before a write runs. `refers` lists what still points at the file (a purge card).
export type ApprovalCard = {
  action: 'upload' | 'unlink' | 'purge';
  summary: string;
  refers: string[];
};
export type Approve = (card: ApprovalCard) => Promise<boolean>;

export type Store = {
  dataRoot: string; // the data folder (parts/<id>/part.json)
  filesRoot: string; // the Mac files folder
  approve: Approve;
};

const EXT = /^[a-z0-9]{1,10}$/;
const HEX = /^[0-9a-f]{64}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function partFile(store: Store, id: string): string {
  // The id is checked before it becomes a path: no `..`, no separator.
  if (!SLUG.test(id)) throw new Error(`not a part id: "${id}"`);
  return join(store.dataRoot, 'parts', id, 'part.json');
}

// Writes next to the target and renames, so a crash never leaves a partial file under the final name.
function writeAtomic(file: string, data: string | Buffer, flag?: 'wx'): void {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, data);
  if (flag === 'wx' && existsSync(file)) {
    rmSync(temp);
    throw new Error(`${file} already exists`);
  }
  renameSync(temp, file);
}

function sha256Of(bytes: Buffer): string {
  return `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
}

function readPart(store: Store, id: string): Part {
  const file = partFile(store, id);
  if (!existsSync(file)) throw new Error(`unknown part "${id}"`);
  const result = parsePart(JSON.parse(readFileSync(file, 'utf8')));
  if (!result.ok) throw new Error(`part "${id}" is not valid: ${result.problems.join('; ')}`);
  return result.value;
}

function checkPart(part: Part): void {
  const result = parsePart(part);
  if (!result.ok) throw new Error(`refusing to write an invalid part: ${result.problems.join('; ')}`);
}

function writePart(store: Store, part: Part): void {
  checkPart(part);
  writeAtomic(partFile(store, part.id), `${JSON.stringify(part, null, 2)}\n`);
}

export function extOf(name: string): string {
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toLowerCase() : '';
  if (!EXT.test(ext)) throw new Error(`"${name}" needs a plain extension (letters and digits, such as stl)`);
  return ext;
}

function hexOf(sha256: string): string {
  const hex = sha256.startsWith('sha256:') ? sha256.slice(7) : '';
  if (!HEX.test(hex)) throw new Error(`not a sha256: ${sha256}`);
  return hex;
}

// The stored name of a hash, or undefined when its bytes are not in the folder.
function storedName(store: Store, hex: string): string | undefined {
  if (!existsSync(store.filesRoot)) return undefined;
  // Only `<hex>.<plain ext>`: a leftover `<hex>.<ext>.<pid>.tmp` from writeAtomic is not a stored file.
  return readdirSync(store.filesRoot).find((entry) => entry.startsWith(`${hex}.`) && EXT.test(entry.slice(65)));
}

function allParts(store: Store): (Part | string)[] {
  const dir = join(store.dataRoot, 'parts');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      try {
        return readPart(store, entry.name);
      } catch {
        return entry.name;
      }
    });
}

// Every `part@revision` whose files or cut file list the hash; a part that cannot be read is listed as such, never skipped.
export function referencesTo(store: Store, sha256: string): string[] {
  const refs: string[] = [];
  for (const part of allParts(store)) {
    if (typeof part === 'string') {
      refs.push(`${part} (unreadable part.json)`);
      continue;
    }
    for (const rev of part.revisions) {
      if (
        rev.files.some((file) => file.sha256 === sha256) ||
        rev.cutFile?.sha256 === sha256 ||
        rev.model?.source.sha256 === sha256
      ) {
        refs.push(`${part.id}@${rev.revision}`);
      }
    }
  }
  return refs;
}

// Stores the bytes under their hash and adds them as the part's next revision, which holds only this file.
// A milled part's new revision needs a cut file, so the file must be a DXF or SVG and becomes its cut file.
// Needs approval.
export async function uploadFile(
  store: Store,
  input: { part: string; name: string; bytes: Buffer; material?: string },
): Promise<{ sha256: string; revision: number }> {
  const part = readPart(store, input.part);
  const ext = extOf(input.name);
  const sha256 = sha256Of(input.bytes);
  const latest = part.revisions[part.revisions.length - 1]!;
  if (latest.files.some((file) => file.sha256 === sha256)) {
    throw new Error(`part "${part.id}" revision ${latest.revision} already has this file`);
  }
  const revision = part.revisions.length + 1;
  const file: PartFile = { sha256, name: input.name };
  if (part.process === 'milled' && ext !== 'dxf' && ext !== 'svg') {
    throw new Error(`a revision of milled part "${part.id}" needs its cut file: upload a DXF or SVG`);
  }
  const next = {
    revision,
    files: [file],
    ...(input.material ? { material: input.material } : {}),
    ...(part.process === 'milled' ? { cutFile: file } : {}),
  };
  // The new part is checked before the card, so an invalid name or material never reaches approval or the disk.
  checkPart({ ...part, revisions: [...part.revisions, next] });
  const card: ApprovalCard = {
    action: 'upload',
    summary: `Add ${input.name} (${sha256}) as ${part.id}@${revision}`,
    refers: [],
  };
  if (!(await store.approve(card))) throw new Error('upload was not approved');
  const now = readPart(store, input.part);
  if (now.revisions.length !== part.revisions.length) throw new Error(`part "${part.id}" changed during the approval`);

  putBytes(store, sha256, ext, input.bytes);
  now.revisions.push(next);
  writePart(store, now);
  return { sha256, revision };
}

// Stores the bytes as `<sha256>.<ext>`. Same hash means the same bytes: an existing file is kept, never
// overwritten, once its bytes check out.
function putBytes(store: Store, sha256: string, ext: string, bytes: Buffer): void {
  mkdirSync(store.filesRoot, { recursive: true });
  const hex = hexOf(sha256);
  const stored = storedName(store, hex);
  if (stored) {
    const path = join(store.filesRoot, stored);
    if (!lstatSync(path).isFile() || sha256Of(readFileSync(path)) !== sha256) {
      throw new Error(`${stored} in the files folder does not match its hash`);
    }
  } else {
    writeAtomic(join(store.filesRoot, `${hex}.${ext}`), bytes, 'wx');
  }
}

type Named = { name: string; bytes: Buffer };

// Adds a parametric part's next revision (F-006-T01): the build123d source, its named parameters and the
// STL, 3MF and STEP the model exported, every file stored by hash. A milled part's model (a code-CAD plate,
// F-008-T03) exports its DXF or SVG instead, which becomes the revision's cut file. Needs approval.
export async function uploadModel(
  store: Store,
  input: {
    part: string;
    source: Named;
    parameters: Record<string, number>;
    exports: Named[];
    material?: string;
    notes?: string;
  },
): Promise<{ revision: number; sha256: Record<string, string> }> {
  const part = readPart(store, input.part);
  const all = [input.source, ...input.exports].map((file) => ({
    ...file,
    ext: extOf(file.name),
    sha256: sha256Of(file.bytes),
  }));
  const revision = part.revisions.length + 1;
  const toFile = (file: (typeof all)[number]): PartFile => ({ sha256: file.sha256, name: file.name });
  const cut = all.slice(1).filter((file) => file.ext === 'dxf' || file.ext === 'svg');
  if (part.process === 'milled' && cut.length !== 1) {
    throw new Error(`a model revision of milled part "${part.id}" needs one cut file: export one DXF or SVG`);
  }
  const next = {
    revision,
    files: all.slice(1).map(toFile),
    ...(input.material ? { material: input.material } : {}),
    ...(part.process === 'milled' ? { cutFile: toFile(cut[0]!) } : {}),
    model: { source: toFile(all[0]!), parameters: input.parameters },
    ...(input.notes ? { notes: input.notes } : {}),
  };
  // Checked before the card, so an invalid model never reaches approval or the disk.
  checkPart({ ...part, revisions: [...part.revisions, next] });
  const card: ApprovalCard = {
    action: 'upload',
    summary: `Add model ${input.source.name} with ${all.length - 1} exports as ${part.id}@${revision}`,
    refers: [],
  };
  if (!(await store.approve(card))) throw new Error('upload was not approved');
  const now = readPart(store, input.part);
  if (now.revisions.length !== part.revisions.length) throw new Error(`part "${part.id}" changed during the approval`);
  for (const file of all) putBytes(store, file.sha256, file.ext, file.bytes);
  now.revisions.push(next);
  writePart(store, now);
  return { revision, sha256: Object.fromEntries(all.map((file) => [file.name, file.sha256])) };
}

// Runs a model: the source bytes and every parameter in, the exported files out.
export type RunModel = (source: Buffer, parameters: Record<string, number>) => Promise<Named[]>;

// Runs a build123d model with an interpreter, as `<interpreter> model.py <out-folder> name=value ...` (the example's
// contract, examples/bracket.py), and returns the files it wrote. The source is what the owner approved on upload.
export function runModelScript(interpreter: string): RunModel {
  return async (source, parameters) => {
    const dir = mkdtempSync(join(tmpdir(), 'bp-model-'));
    try {
      const script = join(dir, 'model.py');
      writeFileSync(script, source);
      const args = [script, join(dir, 'out'), ...Object.entries(parameters).map(([name, value]) => `${name}=${value}`)];
      const code = await new Promise<number | null>((done) => {
        spawn(interpreter, args, { stdio: 'ignore', timeout: 600_000 })
          .on('error', () => done(null))
          .on('close', done);
      });
      if (code !== 0) throw new Error(`the model run failed (the interpreter exited ${String(code)})`);
      const out = join(dir, 'out');
      if (!existsSync(out)) throw new Error('the model run failed (it wrote no output folder)');
      return readdirSync(out).map((name) => ({ name, bytes: readFileSync(join(out, name)) }));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
}

// Changes named parameters of a parametric part on request ("arm 5 mm longer"): runs the latest revision's model with
// the new values and adds the exports as the next revision, never touching the old one (F-006-T02). Needs approval.
export async function reviseModel(
  store: Store,
  input: { part: string; changes: Record<string, number> },
  run: RunModel,
): Promise<{ revision: number; sha256: Record<string, string> }> {
  const part = readPart(store, input.part);
  const latest = part.revisions.at(-1);
  if (!latest?.model) throw new Error(`part "${part.id}" has no model`);
  const { source, parameters } = latest.model;
  let changed = 0;
  for (const [name, value] of Object.entries(input.changes)) {
    if (!Object.hasOwn(parameters, name)) throw new Error(`part "${part.id}" has no parameter "${name}"`);
    if (!Number.isFinite(value)) throw new Error(`parameter "${name}" needs a finite number`);
    if (value !== parameters[name]) changed++;
  }
  if (changed === 0) throw new Error(`nothing to change: every named value is already the part's`);
  const stored = storedName(store, hexOf(source.sha256));
  const bytes = stored ? readFileSync(join(store.filesRoot, stored)) : undefined;
  if (!bytes || sha256Of(bytes) !== source.sha256)
    throw new Error(`the model source ${source.name} is not in the files folder`);
  const next = { ...parameters, ...input.changes };
  const exports = await run(bytes, next);
  return uploadModel(store, {
    part: part.id,
    source: { name: source.name, bytes },
    parameters: next,
    exports,
    material: latest.material,
  });
}

// Removes the reference to a file from one revision. The bytes stay in the files folder. Needs approval.
export async function unlinkFile(
  store: Store,
  input: { part: string; revision: number; sha256: string },
): Promise<void> {
  const part = readPart(store, input.part);
  const rev = part.revisions.find((r) => r.revision === input.revision);
  if (!rev) throw new Error(`part "${part.id}" has no revision ${input.revision}`);
  if (rev.cutFile?.sha256 === input.sha256) {
    throw new Error(`${input.sha256} is the cut file of ${part.id}@${rev.revision}, which a milled revision keeps`);
  }
  if (!rev.files.some((file) => file.sha256 === input.sha256)) {
    throw new Error(`${part.id}@${rev.revision} does not list ${input.sha256}`);
  }
  if (rev.files.length === 1) throw new Error(`${part.id}@${rev.revision} would be left with no file`);
  // Checked before the card, so the unlink never leaves an invalid part (a model revision keeps its exports).
  checkPart({
    ...part,
    revisions: part.revisions.map((r) =>
      r === rev ? { ...r, files: r.files.filter((file) => file.sha256 !== input.sha256) } : r,
    ),
  });
  const card: ApprovalCard = {
    action: 'unlink',
    summary: `Unlink ${input.sha256} from ${part.id}@${rev.revision} (the bytes stay)`,
    refers: [],
  };
  if (!(await store.approve(card))) throw new Error('unlink was not approved');
  const now = readPart(store, input.part);
  if (JSON.stringify(now) !== JSON.stringify(part)) throw new Error(`part "${part.id}" changed during the approval`);
  rev.files = rev.files.filter((file) => file.sha256 !== input.sha256);
  writePart(store, part);
}

// Deletes the bytes for good. Only on the owner's approval of a card that lists what still refers to the file.
export async function purgeFile(store: Store, input: { sha256: string }): Promise<void> {
  const stored = storedName(store, hexOf(input.sha256));
  if (!stored) throw new Error(`${input.sha256} is not in the files folder`);
  const card: ApprovalCard = {
    action: 'purge',
    summary: `Delete ${stored} for good`,
    refers: referencesTo(store, input.sha256),
  };
  if (!(await store.approve(card))) throw new Error('purge was not approved');
  rmSync(join(store.filesRoot, stored));
}
