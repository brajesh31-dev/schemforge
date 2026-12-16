// Invented data only. The write tools (F-003-T06) across the MCP layer and the files store.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { runModelScript, uploadModel, type RunModel } from '../src/files.ts';
import { handleMessage, type Links } from '../src/mcp.ts';
import { MAX_FILE_BYTES } from '../src/store.ts';

const A = Buffer.from('invented rib A');
const B = Buffer.from('invented rib B');
const shaOf = (bytes: Buffer): string => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;

type Folders = { data: string; files: string };

// A part "wing-rib" whose revision 1 lists two stored files, and a part "spar" whose revision 1 lists file A too.
async function withStore(run: (f: Folders) => Promise<void>): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), 'bp-mcp-writes-'));
  const f = { data: join(root, 'data'), files: join(root, 'files') };
  try {
    mkdirSync(join(f.data, 'parts', 'wing-rib'), { recursive: true });
    mkdirSync(join(f.data, 'parts', 'spar'), { recursive: true });
    mkdirSync(f.files);
    for (const bytes of [A, B]) writeFileSync(join(f.files, `${shaOf(bytes).slice(7)}.stl`), bytes);
    const part = (id: string, files: Buffer[]) => ({
      schema: 1,
      id,
      name: id,
      revisions: [{ revision: 1, files: files.map((bytes, i) => ({ sha256: shaOf(bytes), name: `${id}-${i}.stl` })) }],
    });
    writeFileSync(join(f.data, 'parts', 'wing-rib', 'part.json'), JSON.stringify(part('wing-rib', [A, B])));
    writeFileSync(join(f.data, 'parts', 'spar', 'part.json'), JSON.stringify(part('spar', [A])));
    await run(f);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

async function call(f: Folders, name: string, args: unknown, links: Links = {}) {
  const reply = await handleMessage(
    f.data,
    f.files,
    JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
    links,
  );
  const result = reply?.result as { isError?: boolean; content: { text: string }[]; structuredContent?: unknown };
  return { ...result, text: result.content[0]!.text };
}

const partOf = (f: Folders, id: string) =>
  JSON.parse(readFileSync(join(f.data, 'parts', id, 'part.json'), 'utf8')) as {
    revisions: { revision: number; files: { sha256: string }[]; model?: { parameters: object } }[];
  };

test('the four write tools are listed and marked destructive, so 𖣂 NERV shows a card for every call', async () => {
  const reply = await handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":1,"method":"tools/list"}');
  const tools = (reply?.result as { tools: { name: string; annotations?: { destructiveHint?: boolean } }[] }).tools;
  for (const name of ['upload_file', 'unlink_file', 'purge_file', 'revise_model']) {
    const tool = tools.find((t) => t.name === name);
    assert.equal(tool?.annotations?.destructiveHint, true, name);
  }
});

test('upload_file stores the bytes by hash and adds the next revision', async () => {
  await withStore(async (f) => {
    const bytes = Buffer.from('invented rib C');
    const out = await call(f, 'upload_file', { part: 'wing-rib', name: 'rib.stl', base64: bytes.toString('base64') });
    assert.equal(out.isError, undefined, out.text);
    assert.deepEqual(out.structuredContent, { part: 'wing-rib', sha256: shaOf(bytes), revision: 2 });
    assert.deepEqual(readFileSync(join(f.files, `${shaOf(bytes).slice(7)}.stl`)), bytes);
    assert.equal(partOf(f, 'wing-rib').revisions.length, 2);
  });
});

test('upload_file refuses invalid input and writes nothing', async () => {
  await withStore(async (f) => {
    const good = { part: 'wing-rib', name: 'rib.stl', base64: 'aGk=' };
    for (const [args, message] of [
      [{ ...good, base64: 'not base64!' }, /base64: must be base64/],
      [{ ...good, part: '../x' }, /part: must be a non-empty string/],
      [{ ...good, extra: 1 }, /extra: unknown field/],
      [{ part: 'wing-rib', base64: 'aGk=' }, /name: required/],
      [{ ...good, part: 'no-such-part' }, /unknown part "no-such-part"/],
      [{ ...good, name: 'rib' }, /needs a plain extension/],
    ] as const) {
      const out = await call(f, 'upload_file', args);
      assert.equal(out.isError, true);
      assert.match(out.text, message);
      assert.ok(!out.text.includes(f.data) && !out.text.includes(f.files), out.text);
    }
    assert.equal(readdirSync(f.files).length, 2);
    assert.equal(partOf(f, 'wing-rib').revisions.length, 1);
  });
});

test('unlink_file removes the reference from one revision; the bytes stay', async () => {
  await withStore(async (f) => {
    const out = await call(f, 'unlink_file', { part: 'wing-rib', revision: 1, sha256: shaOf(B) });
    assert.equal(out.isError, undefined, out.text);
    assert.deepEqual(
      partOf(f, 'wing-rib').revisions[0]!.files.map((x) => x.sha256),
      [shaOf(A)],
    );
    assert.ok(existsSync(join(f.files, `${shaOf(B).slice(7)}.stl`)));
    const bad = await call(f, 'unlink_file', { part: 'wing-rib', revision: 0, sha256: shaOf(A) });
    assert.match(bad.text, /revision: must be a whole number from 1/);
    const last = await call(f, 'unlink_file', { part: 'wing-rib', revision: 1, sha256: shaOf(A) });
    assert.match(last.text, /would be left with no file/);
  });
});

test('purge_file deletes only when refers is what the store finds still naming the file', async () => {
  await withStore(async (f) => {
    const path = join(f.files, `${shaOf(A).slice(7)}.stl`);
    const wrong = await call(f, 'purge_file', { sha256: shaOf(A), refers: ['spar@1'] });
    assert.equal(wrong.isError, true);
    assert.match(wrong.text, /nothing deleted: the file is named by .*wing-rib@1/);
    assert.ok(existsSync(path));
    const bad = await call(f, 'purge_file', { sha256: shaOf(A), refers: 'spar@1' });
    assert.match(bad.text, /refers: must be a list of strings/);
    const out = await call(f, 'purge_file', { sha256: shaOf(A), refers: ['wing-rib@1', 'spar@1'] });
    assert.equal(out.isError, undefined, out.text);
    assert.ok(!existsSync(path));
  });
});

test('revise_model runs the model with the changed parameters and adds the next revision', async () => {
  await withStore(async (f) => {
    const exports = (tag: string) =>
      ['stl', '3mf', 'step'].map((ext) => ({ name: `rib.${ext}`, bytes: Buffer.from(`${tag} ${ext}`) }));
    await uploadModel(
      { dataRoot: f.data, filesRoot: f.files, approve: async () => true },
      {
        part: 'spar',
        source: { name: 'spar.py', bytes: Buffer.from('invented model') },
        parameters: { arm: 40 },
        exports: exports('old'),
      },
    );
    const seen: Record<string, number>[] = [];
    const run: RunModel = async (_source, parameters) => (seen.push(parameters), exports('new'));
    const none = await call(f, 'revise_model', { part: 'spar', changes: { arm: 45 } });
    assert.match(none.text, /needs the model interpreter/);
    const bad = await call(f, 'revise_model', { part: 'spar', changes: { arm: 'long' } }, { run });
    assert.match(bad.text, /changes.arm: must be a finite number/);
    const out = await call(f, 'revise_model', { part: 'spar', changes: { arm: 45 } }, { run });
    assert.equal(out.isError, undefined, out.text);
    assert.deepEqual(seen, [{ arm: 45 }]);
    const revs = partOf(f, 'spar').revisions;
    assert.equal(revs.length, 3);
    assert.deepEqual(revs[2]!.model?.parameters, { arm: 45 });
  });
});

test('a failed model run never names the interpreter path', async () => {
  await withStore(async (f) => {
    const exports = ['stl', '3mf', 'step'].map((ext) => ({ name: `rib.${ext}`, bytes: Buffer.from(`old ${ext}`) }));
    await uploadModel(
      { dataRoot: f.data, filesRoot: f.files, approve: async () => true },
      {
        part: 'spar',
        source: { name: 'spar.py', bytes: Buffer.from('invented model') },
        parameters: { arm: 40 },
        exports,
      },
    );
    const interpreter = join(f.data, 'private-venv', 'bin', 'python');
    const out = await call(
      f,
      'revise_model',
      { part: 'spar', changes: { arm: 45 } },
      { run: runModelScript(interpreter) },
    );
    assert.equal(out.isError, true);
    assert.match(out.text, /the model run failed/);
    assert.ok(!out.text.includes('private-venv'), out.text);
  });
});

test('upload_file refuses a name with a folder and a file over 20 MiB; purge_file an unknown or invalid hash', async () => {
  await withStore(async (f) => {
    const sep = await call(f, 'upload_file', { part: 'wing-rib', name: 'sub/rib.stl', base64: 'aGk=' });
    assert.equal(sep.isError, true);
    assert.match(sep.text, /name/);
    const big = Buffer.alloc(MAX_FILE_BYTES + 1).toString('base64');
    const large = await call(f, 'upload_file', { part: 'wing-rib', name: 'rib.stl', base64: big });
    assert.match(large.text, /base64: the file is larger than 20971520 bytes/);
    const most = Buffer.alloc(MAX_FILE_BYTES, 7);
    const fits = await call(f, 'upload_file', { part: 'spar', name: 'big.stl', base64: most.toString('base64') });
    assert.equal(fits.isError, undefined, fits.text);
    rmSync(join(f.files, `${shaOf(most).slice(7)}.stl`));
    assert.equal(readdirSync(f.files).length, 2);
    assert.equal(partOf(f, 'wing-rib').revisions.length, 1);
    const unknown = await call(f, 'purge_file', { sha256: `sha256:${'0'.repeat(64)}`, refers: [] });
    assert.match(unknown.text, /is not in the files folder/);
    const invalid = await call(f, 'purge_file', { sha256: 'sha256:xyz', refers: [] });
    assert.match(invalid.text, /sha256: must be a non-empty string/);
    assert.equal(readdirSync(f.files).length, 2);
  });
});
