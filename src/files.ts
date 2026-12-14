// The files folder and its write operations (F-003-T01). A file is stored as `<sha256>.<ext>` and never
// overwritten; upload and unlink are write tools that run only after an approval; bytes are removed
// only by a purge the owner approves on a card that lists what still refers to the file.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

function partFile(store: Store, id: string): string {
  return join(store.dataRoot, 'parts', id, 'part.json');
}

function readPart(store: Store, id: string): Part {
  const file = partFile(store, id);
  if (!existsSync(file)) throw new Error(`unknown part "${id}"`);
  const result = parsePart(JSON.parse(readFileSync(file, 'utf8')));
  if (!result.ok) throw new Error(`part "${id}" is not valid: ${result.problems.join('; ')}`);
  return result.value;
}

function writePart(store: Store, part: Part): void {
  const result = parsePart(part);
  if (!result.ok) throw new Error(`refusing to write an invalid part: ${result.problems.join('; ')}`);
  writeFileSync(partFile(store, part.id), `${JSON.stringify(part, null, 2)}\n`);
}

function extOf(name: string): string {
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
  return readdirSync(store.filesRoot).find((entry) => entry.startsWith(`${hex}.`));
}

function allParts(store: Store): Part[] {
  const dir = join(store.dataRoot, 'parts');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(partFile(store, entry.name)))
    .map((entry) => readPart(store, entry.name));
}

// Every `part@revision` whose files list the hash.
export function referencesTo(store: Store, sha256: string): string[] {
  const refs: string[] = [];
  for (const part of allParts(store)) {
    for (const rev of part.revisions) {
      if (rev.files.some((file) => file.sha256 === sha256)) refs.push(`${part.id}@${rev.revision}`);
    }
  }
  return refs;
}

// Stores the bytes under their hash and adds them as the part's next revision. Needs approval.
export async function uploadFile(
  store: Store,
  input: { part: string; name: string; bytes: Buffer; material?: string },
): Promise<{ sha256: string; revision: number }> {
  const part = readPart(store, input.part);
  const ext = extOf(input.name);
  const sha256 = `sha256:${createHash('sha256').update(input.bytes).digest('hex')}`;
  const latest = part.revisions[part.revisions.length - 1]!;
  if (latest.files.some((file) => file.sha256 === sha256)) {
    throw new Error(`part "${part.id}" revision ${latest.revision} already has this file`);
  }
  const revision = part.revisions.length + 1;
  const card: ApprovalCard = {
    action: 'upload',
    summary: `Add ${input.name} (${sha256}) as ${part.id}@${revision}`,
    refers: [],
  };
  if (!(await store.approve(card))) throw new Error('upload was not approved');

  mkdirSync(store.filesRoot, { recursive: true });
  // Same hash means the same bytes: an existing file is kept as it is, never overwritten.
  if (!storedName(store, hexOf(sha256))) {
    writeFileSync(join(store.filesRoot, `${hexOf(sha256)}.${ext}`), input.bytes, { flag: 'wx' });
  }
  const file: PartFile = { sha256, name: input.name };
  part.revisions.push({ revision, files: [file], ...(input.material ? { material: input.material } : {}) });
  writePart(store, part);
  return { sha256, revision };
}

// Removes the reference to a file from one revision. The bytes stay in the files folder. Needs approval.
export async function unlinkFile(
  store: Store,
  input: { part: string; revision: number; sha256: string },
): Promise<void> {
  const part = readPart(store, input.part);
  const rev = part.revisions.find((r) => r.revision === input.revision);
  if (!rev) throw new Error(`part "${part.id}" has no revision ${input.revision}`);
  if (!rev.files.some((file) => file.sha256 === input.sha256)) {
    throw new Error(`${part.id}@${rev.revision} does not list ${input.sha256}`);
  }
  if (rev.files.length === 1) throw new Error(`${part.id}@${rev.revision} would be left with no file`);
  const card: ApprovalCard = {
    action: 'unlink',
    summary: `Unlink ${input.sha256} from ${part.id}@${rev.revision} (the bytes stay)`,
    refers: [],
  };
  if (!(await store.approve(card))) throw new Error('unlink was not approved');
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
