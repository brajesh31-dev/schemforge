import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import {
  purgeFile,
  referencesTo,
  unlinkFile,
  uploadFile,
  validateFolder,
  type ApprovalCard,
  type Store,
} from '../src/index.ts';

function hashOf(bytes: Buffer): string {
  return `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
}

const A = Buffer.from('invented bytes A');
const B = Buffer.from('invented bytes B');

// A data folder with one part "bracket" at revision 1 (file A, already in the files folder).
function setup(answer: boolean): { store: Store; cards: ApprovalCard[] } {
  const root = mkdtempSync(join(tmpdir(), 'bp-files-'));
  const dataRoot = join(root, 'data');
  const filesRoot = join(root, 'files');
  mkdirSync(join(dataRoot, 'parts', 'bracket'), { recursive: true });
  mkdirSync(filesRoot);
  const part = {
    schema: 1,
    id: 'bracket',
    name: 'Bracket',
    revisions: [{ revision: 1, files: [{ sha256: hashOf(A), name: 'bracket.stl' }] }],
  };
  writeFileSync(join(dataRoot, 'parts', 'bracket', 'part.json'), JSON.stringify(part));
  writeFileSync(join(filesRoot, `${hashOf(A).slice(7)}.stl`), A);
  const cards: ApprovalCard[] = [];
  return { store: { dataRoot, filesRoot, approve: async (card) => (cards.push(card), answer) }, cards };
}

test('upload stores <sha256>.<ext> and adds a new part revision after approval', async () => {
  const { store, cards } = setup(true);
  const result = await uploadFile(store, { part: 'bracket', name: 'bracket-v2.STL', bytes: B });
  assert.deepEqual(result, { sha256: hashOf(B), revision: 2 });
  assert.equal(cards[0]!.action, 'upload');
  assert.deepEqual(
    readdirSync(store.filesRoot).sort(),
    [`${hashOf(A).slice(7)}.stl`, `${hashOf(B).slice(7)}.stl`].sort(),
  );
  assert.deepEqual(validateFolder(store.dataRoot), []);
  assert.deepEqual(referencesTo(store, hashOf(B)), ['bracket@2']);
});

test('upload without approval writes nothing', async () => {
  const { store } = setup(false);
  await assert.rejects(uploadFile(store, { part: 'bracket', name: 'x.stl', bytes: B }), /not approved/);
  assert.equal(readdirSync(store.filesRoot).length, 1);
  assert.equal(referencesTo(store, hashOf(B)).length, 0);
});

test('upload refuses the same file again, an unknown part and a name without extension', async () => {
  const { store } = setup(true);
  await assert.rejects(uploadFile(store, { part: 'bracket', name: 'again.stl', bytes: A }), /already has this file/);
  await assert.rejects(uploadFile(store, { part: 'nope', name: 'x.stl', bytes: B }), /unknown part/);
  await assert.rejects(uploadFile(store, { part: 'bracket', name: 'noext', bytes: B }), /extension/);
});

test('upload never overwrites an existing file of the same hash', async () => {
  const { store } = setup(true);
  await uploadFile(store, { part: 'bracket', name: 'b.stl', bytes: B });
  // Back to A as revision 3: A is already stored, its bytes stay untouched.
  const before = readFileSync(join(store.filesRoot, `${hashOf(A).slice(7)}.stl`));
  const result = await uploadFile(store, { part: 'bracket', name: 'a.stl', bytes: A });
  assert.equal(result.revision, 3);
  assert.deepEqual(readFileSync(join(store.filesRoot, `${hashOf(A).slice(7)}.stl`)), before);
  assert.equal(readdirSync(store.filesRoot).length, 2);
});

test('unlink removes only the reference and keeps the bytes', async () => {
  const { store, cards } = setup(true);
  const part = JSON.parse(readFileSync(join(store.dataRoot, 'parts', 'bracket', 'part.json'), 'utf8'));
  part.revisions[0].files.push({ sha256: hashOf(B), name: 'extra.stl' });
  writeFileSync(join(store.dataRoot, 'parts', 'bracket', 'part.json'), JSON.stringify(part));
  await unlinkFile(store, { part: 'bracket', revision: 1, sha256: hashOf(B) });
  assert.equal(cards[0]!.action, 'unlink');
  assert.deepEqual(referencesTo(store, hashOf(B)), []);
  assert.ok(existsSync(join(store.filesRoot, `${hashOf(A).slice(7)}.stl`)));
});

test('unlink needs approval, a listed file and keeps one file per revision', async () => {
  const denied = setup(false);
  await assert.rejects(
    unlinkFile(denied.store, { part: 'bracket', revision: 1, sha256: hashOf(A) }),
    /left with no file/,
  );
  const { store } = setup(true);
  await assert.rejects(unlinkFile(store, { part: 'bracket', revision: 1, sha256: hashOf(B) }), /does not list/);
  await assert.rejects(unlinkFile(store, { part: 'bracket', revision: 9, sha256: hashOf(A) }), /no revision 9/);
});

test('unlink without approval leaves the reference', async () => {
  const { store } = setup(false);
  const path = join(store.dataRoot, 'parts', 'bracket', 'part.json');
  const part = JSON.parse(readFileSync(path, 'utf8'));
  part.revisions[0].files.push({ sha256: hashOf(B), name: 'extra.stl' });
  writeFileSync(path, JSON.stringify(part));
  await assert.rejects(unlinkFile(store, { part: 'bracket', revision: 1, sha256: hashOf(B) }), /not approved/);
  assert.deepEqual(referencesTo(store, hashOf(B)), ['bracket@1']);
});

test('purge lists what still refers to the file and deletes only after approval', async () => {
  const { store, cards } = setup(true);
  await purgeFile(store, { sha256: hashOf(A) });
  assert.equal(cards[0]!.action, 'purge');
  assert.deepEqual(cards[0]!.refers, ['bracket@1']);
  assert.equal(readdirSync(store.filesRoot).length, 0);
});

test('purge without approval keeps the bytes; an unknown or malformed hash fails', async () => {
  const { store } = setup(false);
  await assert.rejects(purgeFile(store, { sha256: hashOf(A) }), /not approved/);
  assert.equal(readdirSync(store.filesRoot).length, 1);
  await assert.rejects(purgeFile(store, { sha256: hashOf(B) }), /not in the files folder/);
  await assert.rejects(purgeFile(store, { sha256: 'abc' }), /not a sha256/);
});
