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
  uploadModel,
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

test('a model upload stores source and exports by hash as the next revision; a changed parameter is another', async () => {
  const { store, cards } = setup(true);
  const exports = ['stl', '3mf', 'step'].map((ext) => ({ name: `bracket.${ext}`, bytes: Buffer.from(`1 ${ext}`) }));
  const source = { name: 'bracket.py', bytes: Buffer.from('length = 40') };
  const first = await uploadModel(store, { part: 'bracket', source, parameters: { length: 40 }, exports });
  assert.equal(first.revision, 2);
  assert.equal(first.sha256['bracket.py'], hashOf(source.bytes));
  assert.equal(cards.length, 1);
  assert.equal(readdirSync(store.filesRoot).length, 5);
  assert.deepEqual(validateFolder(store.dataRoot), []);
  assert.deepEqual(referencesTo(store, hashOf(source.bytes)), ['bracket@2']);
  assert.deepEqual(referencesTo(store, hashOf(exports[2]!.bytes)), ['bracket@2']);

  const longer = exports.map((file) => ({ ...file, bytes: Buffer.from(`2 ${file.name}`) }));
  const second = await uploadModel(store, {
    part: 'bracket',
    source: { ...source, bytes: Buffer.from('length = 45') },
    parameters: { length: 45 },
    exports: longer,
  });
  assert.equal(second.revision, 3);
  assert.deepEqual(validateFolder(store.dataRoot), []);
  assert.equal(readdirSync(store.filesRoot).length, 9);
});

test('a model upload missing an export or without approval writes nothing', async () => {
  const source = { name: 'bracket.py', bytes: Buffer.from('length = 40') };
  const stl = { name: 'bracket.stl', bytes: Buffer.from('stl') };
  const refused = setup(true);
  await assert.rejects(
    uploadModel(refused.store, { part: 'bracket', source, parameters: { length: 40 }, exports: [stl] }),
    /needs a \.3mf export/,
  );
  assert.equal(refused.cards.length, 0);
  assert.equal(readdirSync(refused.store.filesRoot).length, 1);

  const unapproved = setup(false);
  const exports = ['stl', '3mf', 'step'].map((ext) => ({ name: `bracket.${ext}`, bytes: Buffer.from(ext) }));
  await assert.rejects(
    uploadModel(unapproved.store, { part: 'bracket', source, parameters: { length: 40 }, exports }),
    /not approved/,
  );
  assert.equal(readdirSync(unapproved.store.filesRoot).length, 1);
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

test('unlink keeps one file per revision and needs a listed file and a known revision', async () => {
  const last = setup(true);
  await assert.rejects(
    unlinkFile(last.store, { part: 'bracket', revision: 1, sha256: hashOf(A) }),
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

test('a leftover temporary file is not a stored file: upload stores the bytes, purge says they are missing', async () => {
  const { store } = setup(true);
  const hexB = hashOf(B).slice(7);
  writeFileSync(join(store.filesRoot, `${hexB}.stl.4242.tmp`), 'half written');
  const result = await uploadFile(store, { part: 'bracket', name: 'bracket-v2.stl', bytes: B });
  assert.deepEqual(result, { sha256: hashOf(B), revision: 2 });
  assert.deepEqual(readFileSync(join(store.filesRoot, `${hexB}.stl`)), B);

  const hexC = hashOf(Buffer.from('invented bytes C')).slice(7);
  writeFileSync(join(store.filesRoot, `${hexC}.stl.4242.tmp`), 'half written');
  await assert.rejects(purgeFile(store, { sha256: `sha256:${hexC}` }), /not in the files folder/);
});

test('a part id is checked before it becomes a path', async () => {
  const { store, cards } = setup(true);
  await assert.rejects(uploadFile(store, { part: '../../x', name: 'x.stl', bytes: B }), /not a part id/);
  await assert.rejects(unlinkFile(store, { part: '../bracket', revision: 1, sha256: hashOf(A) }), /not a part id/);
  assert.equal(cards.length, 0);
});

test('an invalid file name is refused before the card, leaving no orphan bytes', async () => {
  const { store, cards } = setup(true);
  await assert.rejects(uploadFile(store, { part: 'bracket', name: 'a/b.stl', bytes: B }), /invalid part/);
  assert.equal(cards.length, 0);
  assert.equal(readdirSync(store.filesRoot).length, 1);
});

test('a stored file whose bytes do not match its hash is never referenced', async () => {
  const { store } = setup(true);
  writeFileSync(join(store.filesRoot, `${hashOf(B).slice(7)}.stl`), 'truncated');
  await assert.rejects(uploadFile(store, { part: 'bracket', name: 'b.stl', bytes: B }), /does not match its hash/);
  assert.deepEqual(referencesTo(store, hashOf(B)), []);
});

test('a part changed while the card was open is not overwritten', async () => {
  const { store } = setup(true);
  const path = join(store.dataRoot, 'parts', 'bracket', 'part.json');
  store.approve = async () => {
    const part = JSON.parse(readFileSync(path, 'utf8'));
    part.revisions.push({ revision: 2, files: [{ sha256: hashOf(A), name: 'other.stl' }] });
    writeFileSync(path, JSON.stringify(part));
    return true;
  };
  await assert.rejects(uploadFile(store, { part: 'bracket', name: 'b.stl', bytes: B }), /changed during the approval/);
  assert.equal(JSON.parse(readFileSync(path, 'utf8')).revisions.length, 2);
});

test('an unlink whose card was held open while an upload added a revision keeps revision 2', async () => {
  const { store } = setup(true);
  const path = join(store.dataRoot, 'parts', 'bracket', 'part.json');
  const part = JSON.parse(readFileSync(path, 'utf8'));
  part.revisions[0].files.push({ sha256: hashOf(B), name: 'extra.stl' });
  writeFileSync(path, JSON.stringify(part));
  const uploader: Store = { ...store, approve: async () => true };
  store.approve = async () => {
    await uploadFile(uploader, { part: 'bracket', name: 'c.stl', bytes: Buffer.from('invented bytes C') });
    return true;
  };
  await assert.rejects(
    unlinkFile(store, { part: 'bracket', revision: 1, sha256: hashOf(B) }),
    /changed during the approval/,
  );
  const after = JSON.parse(readFileSync(path, 'utf8'));
  assert.equal(after.revisions.length, 2);
  assert.equal(after.revisions[0].files.length, 2);
});

test('a purge card lists an unreadable part instead of failing', async () => {
  const { store, cards } = setup(true);
  mkdirSync(join(store.dataRoot, 'parts', 'broken'));
  writeFileSync(join(store.dataRoot, 'parts', 'broken', 'part.json'), '{');
  await purgeFile(store, { sha256: hashOf(A) });
  assert.deepEqual(cards[0]!.refers, ['bracket@1', 'broken (unreadable part.json)']);
});

// F-008-T01: "plate" is milled; its revision 1 has model A and cut file B (B only as the cut file).
function milled(answer: boolean): { store: Store; cards: ApprovalCard[] } {
  const made = setup(answer);
  const part = {
    schema: 1,
    id: 'plate',
    name: 'Plate',
    process: 'milled',
    revisions: [
      {
        revision: 1,
        files: [{ sha256: hashOf(A), name: 'plate.stl' }],
        cutFile: { sha256: hashOf(B), name: 'plate.dxf' },
      },
    ],
  };
  mkdirSync(join(made.store.dataRoot, 'parts', 'plate'));
  writeFileSync(join(made.store.dataRoot, 'parts', 'plate', 'part.json'), JSON.stringify(part));
  writeFileSync(join(made.store.filesRoot, `${hashOf(B).slice(7)}.dxf`), B);
  return made;
}

// F-008-T03: a code-CAD plate (examples/plate.py) exports its DXF; the upload makes it the milled part's next
// revision, the DXF its cut file, with the milling notes plate.py prints.
test("a milled plate's model upload stores its DXF as the new revision's cut file, with its milling notes", async () => {
  const { store, cards } = milled(true);
  const source = { name: 'plate.py', bytes: Buffer.from('length = 60') };
  const dxf = { name: 'plate.dxf', bytes: Buffer.from('invented DXF') };
  const notes = 'Drill 2 mm and 3 mm holes, then cut the window and the outline with the 3 mm end mill.';
  const result = await uploadModel(store, { part: 'plate', source, parameters: { length: 60 }, exports: [dxf], notes });
  assert.equal(result.revision, 2);
  assert.equal(cards.length, 1);
  const part = JSON.parse(readFileSync(join(store.dataRoot, 'parts', 'plate', 'part.json'), 'utf8'));
  assert.deepEqual(part.revisions[1].cutFile, { sha256: hashOf(dxf.bytes), name: 'plate.dxf' });
  assert.deepEqual(part.revisions[1].model, {
    source: { sha256: hashOf(source.bytes), name: 'plate.py' },
    parameters: { length: 60 },
  });
  assert.equal(part.revisions[1].notes, notes);
  assert.ok(existsSync(join(store.filesRoot, `${hashOf(dxf.bytes).slice(7)}.dxf`)));
  assert.deepEqual(validateFolder(store.dataRoot), []);
  assert.deepEqual(referencesTo(store, hashOf(dxf.bytes)), ['plate@2']);
});

test('a milled model upload without a DXF or SVG export is refused before any card', async () => {
  const { store, cards } = milled(true);
  const source = { name: 'plate.py', bytes: Buffer.from('length = 60') };
  const step = { name: 'plate.step', bytes: Buffer.from('invented STEP') };
  await assert.rejects(
    uploadModel(store, { part: 'plate', source, parameters: { length: 60 }, exports: [step] }),
    /cut file/,
  );
  assert.equal(cards.length, 0);
  assert.equal(readdirSync(store.filesRoot).length, 2);
});

test('a cut file counts as a reference, so a purge card lists it', async () => {
  const { store, cards } = milled(false);
  assert.deepEqual(referencesTo(store, hashOf(B)), ['plate@1']);
  await assert.rejects(purgeFile(store, { sha256: hashOf(B) }), /not approved/);
  assert.deepEqual(cards[0]!.refers, ['plate@1']);
});

test("an upload to a milled part is the new revision's cut file; another kind of file is refused", async () => {
  const C = Buffer.from('invented bytes C');
  const refused = milled(true);
  await assert.rejects(uploadFile(refused.store, { part: 'plate', name: 'plate-v2.stl', bytes: C }), /cut file/);
  assert.equal(refused.cards.length, 0);

  const { store } = milled(true);
  assert.deepEqual(await uploadFile(store, { part: 'plate', name: 'plate-v2.svg', bytes: C }), {
    sha256: hashOf(C),
    revision: 2,
  });
  const part = JSON.parse(readFileSync(join(store.dataRoot, 'parts', 'plate', 'part.json'), 'utf8'));
  assert.deepEqual(part.revisions[1].cutFile, { sha256: hashOf(C), name: 'plate-v2.svg' });
  assert.deepEqual(validateFolder(store.dataRoot), []);
});

test('unlink refuses the cut file of a milled revision', async () => {
  const { store, cards } = milled(true);
  await assert.rejects(unlinkFile(store, { part: 'plate', revision: 1, sha256: hashOf(B) }), /cut file of plate@1/);
  assert.equal(cards.length, 0);
});

test("unlink refuses a model revision's STL, 3MF or STEP export, which the model needs", async () => {
  const { store, cards } = setup(true);
  const exports = ['stl', '3mf', 'step', 'png'].map((ext) => ({
    name: `bracket.${ext}`,
    bytes: Buffer.from(`m ${ext}`),
  }));
  const source = { name: 'bracket.py', bytes: Buffer.from('length = 40') };
  const { revision } = await uploadModel(store, { part: 'bracket', source, parameters: { length: 40 }, exports });
  await assert.rejects(
    unlinkFile(store, { part: 'bracket', revision, sha256: hashOf(exports[0]!.bytes) }),
    /needs a \.stl export/,
  );
  assert.equal(cards.length, 1);
  await unlinkFile(store, { part: 'bracket', revision, sha256: hashOf(exports[3]!.bytes) });
  assert.deepEqual(validateFolder(store.dataRoot), []);
});
