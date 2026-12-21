// Invented data only: a made-up "toy-glider" design. Tests run across the MCP tool layer and the store.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { uploadFile } from '../src/files.ts';
import { handleMessage } from '../src/mcp.ts';
import { MAX_FILE_BYTES, type BlueprintInfo, type PartFileInfo } from '../src/store.ts';

const HEX = 'c'.repeat(64);
const HEX2 = 'd'.repeat(64);

function write(root: string, path: string, value: unknown): void {
  const file = join(root, path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, JSON.stringify(value));
}

async function withData(run: (root: string) => void | Promise<void>): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-mcp-'));
  try {
    write(root, 'blueprints/toy-glider/blueprint.json', { schema: 1, id: 'toy-glider', name: 'Toy glider' });
    for (const id of ['1.9', '1.10']) {
      write(root, `blueprints/toy-glider/v${id}/version.json`, {
        schema: 1,
        id,
        status: 'draft',
        positions: ['m1', 'm2', 'm3', 'm4'],
      });
      write(root, `blueprints/toy-glider/v${id}/bom.json`, {
        schema: 1,
        rows: [
          { kind: 'printed', part: 'wing-rib@1', qty: 4, positions: ['m1', 'm2', 'm3', 'm4'] },
          { kind: 'printed', part: 'tail-fin@2', qty: 1 },
          { kind: 'bought', model: 'Invented servo X1', qty: 2 },
        ],
      });
    }
    write(root, 'parts/wing-rib/part.json', {
      schema: 1,
      id: 'wing-rib',
      name: 'Wing rib',
      revisions: [{ revision: 1, material: 'TPU', files: [{ sha256: `sha256:${HEX}`, name: 'rib.stl' }] }],
    });
    write(root, 'parts/tail-fin/part.json', {
      schema: 1,
      id: 'tail-fin',
      name: 'Tail fin',
      revisions: [
        { revision: 1, files: [{ sha256: `sha256:${HEX2}`, name: 'fin-old.stl' }] },
        { revision: 2, material: 'PETG', files: [{ sha256: `sha256:${'e'.repeat(64)}`, name: 'fin.stl' }] },
      ],
    });
    await run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

async function call(root: string, name: string, args: unknown) {
  const reply = await handleMessage(
    root,
    '/files',
    JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  );
  return (reply?.result ?? {}) as {
    isError?: boolean;
    structuredContent: BlueprintInfo & PartFileInfo;
    content: { text: string }[];
  };
}

test('tools/list offers the four read tools (wiring_lookup: F-026-T02) and the four write tools (F-003-T06); initialize answers; a notification gets no reply', async () => {
  const list = await handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":1,"method":"tools/list"}');
  assert.deepEqual(
    (list?.result as { tools: { name: string }[] }).tools.map((t) => t.name),
    [
      'blueprint_lookup',
      'bom_check',
      'part_file',
      'wiring_lookup',
      'upload_file',
      'unlink_file',
      'purge_file',
      'revise_model',
    ],
  );
  assert.ok((await handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":2,"method":"initialize"}'))?.result);
  assert.equal(await handleMessage('/x', '/y', '{"jsonrpc":"2.0","method":"notifications/initialized"}'), undefined);
  assert.equal((await handleMessage('/x', '/y', 'not json'))?.error?.code, -32700);
  assert.equal((await handleMessage('/x', '/y', '[1]'))?.error?.code, -32600);
  assert.equal((await handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":3,"method":"nope"}'))?.error?.code, -32601);
});

test('a malformed request, an unknown tool and an unexpected failure are protocol errors', async () => {
  const code = async (line: string) => (await handleMessage('/x', '/y', line))?.error?.code;
  assert.equal(await code('{"id":1,"method":"ping"}'), -32600);
  assert.equal(await code('{"jsonrpc":"2.0","id":{},"method":"ping"}'), -32600);
  assert.deepEqual(await handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":0,"method":"ping"}'), {
    jsonrpc: '2.0',
    id: 0,
    result: {},
  });
  assert.equal(
    await code('{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"nope","arguments":{}}}'),
    -32602,
  );
  await withData(async (root) => {
    // A blueprint folder that can be entered but not listed makes the store throw something that is not a tool error.
    const base = join(root, 'blueprints/toy-glider');
    chmodSync(base, 0o100);
    try {
      const reply = await handleMessage(
        root,
        '/files',
        JSON.stringify({
          jsonrpc: '2.0',
          id: 5,
          method: 'tools/call',
          params: { name: 'blueprint_lookup', arguments: { blueprint: 'toy-glider' } },
        }),
      );
      assert.deepEqual(reply?.error, { code: -32603, message: 'internal error' });
    } finally {
      chmodSync(base, 0o755);
    }
  });
});

test('blueprint_lookup returns the newest version with counts, materials and positions', async () => {
  await withData(async (root) => {
    const out = (await call(root, 'blueprint_lookup', { blueprint: 'toy-glider' })).structuredContent;
    assert.equal(out.version, '1.10');
    assert.deepEqual(out.printed[0], {
      part: 'wing-rib',
      name: 'Wing rib',
      revision: 1,
      qty: 4,
      positions: ['m1', 'm2', 'm3', 'm4'],
      material: 'TPU',
    });
    assert.equal(out.printed[1].material, 'PETG');
    assert.deepEqual(out.bought, [{ model: 'Invented servo X1', qty: 2 }]);
    assert.equal(
      (await call(root, 'blueprint_lookup', { blueprint: 'toy-glider', version: '1.9' })).structuredContent.version,
      '1.9',
    );
  });
});

test('part_file resolves by name, id or position and returns stored <hex>.<ext> paths', async () => {
  await withData(async (root) => {
    const byName = (await call(root, 'part_file', { blueprint: 'toy-glider', part: 'tail FIN' })).structuredContent;
    assert.equal(byName.revision, 2);
    assert.equal(byName.files[0].name, 'fin.stl');
    assert.equal(byName.files[0].path, `/files/${'e'.repeat(64)}.stl`);
    const byPosition = (await call(root, 'part_file', { blueprint: 'toy-glider', position: 'm3' })).structuredContent;
    assert.equal(byPosition.part, 'wing-rib');
    assert.equal(byPosition.files[0].path, `/files/${HEX}.stl`);
    assert.equal(
      (await call(root, 'part_file', { blueprint: 'toy-glider', part: 'wing-rib', position: 'm2' })).isError,
      undefined,
    );
  });
});

test('part_file returns the side and print profile, none and null when the data has none (F-002-T04, for nerv:F-121-T05)', async () => {
  await withData(async (root) => {
    write(root, 'parts/wing-rib/part.json', {
      schema: 1,
      id: 'wing-rib',
      name: 'Wing rib',
      side: 'left',
      revisions: [
        {
          revision: 1,
          material: 'TPU',
          printProfile: 'TPU 0.2 mm',
          files: [{ sha256: `sha256:${HEX}`, name: 'rib.stl' }],
        },
      ],
    });
    const sided = (await call(root, 'part_file', { blueprint: 'toy-glider', part: 'wing-rib' })).structuredContent;
    assert.equal(sided.side, 'left');
    assert.equal(sided.printProfile, 'TPU 0.2 mm');
    const plain = (await call(root, 'part_file', { blueprint: 'toy-glider', part: 'tail-fin' })).structuredContent;
    assert.equal(plain.side, 'none');
    assert.equal(plain.printProfile, null, 'a revision without a profile');
  });
});

test("part_file returns one file's bytes as base64 when asked, capped in size (F-002-T04)", async () => {
  await withData(async (root) => {
    const filesRoot = mkdtempSync(join(tmpdir(), 'blueprints-bytes-'));
    try {
      const ask = async (args: object) => {
        const reply = await handleMessage(
          root,
          filesRoot,
          JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'tools/call',
            params: { name: 'part_file', arguments: { blueprint: 'toy-glider', part: 'wing-rib', ...args } },
          }),
        );
        return reply?.result as { isError?: boolean; structuredContent: PartFileInfo; content: { text: string }[] };
      };
      const missing = await ask({ bytesOf: 'rib.stl' });
      assert.equal(missing.isError, true);
      assert.equal(missing.content[0]!.text, 'rib.stl is not in the files folder');
      assert.ok(!missing.content[0]!.text.includes(filesRoot), 'never the machine path');

      writeFileSync(join(filesRoot, `${HEX}.stl`), 'invented solid');
      const out = (await ask({ bytesOf: 'RIB.STL' })).structuredContent;
      assert.equal(Buffer.from(out.files[0]!.base64!, 'base64').toString(), 'invented solid');
      assert.equal((await ask({})).structuredContent.files[0]!.base64, undefined, 'no bytes unless asked');

      const unknown = await ask({ bytesOf: 'wing.3mf' });
      assert.equal(unknown.isError, true);
      assert.match(unknown.content[0]!.text, /bytesOf: no file named wing\.3mf; files: rib\.stl/);

      writeFileSync(join(filesRoot, `${HEX}.stl`), Buffer.alloc(MAX_FILE_BYTES + 1));
      const big = await ask({ bytesOf: 'rib.stl' });
      assert.equal(big.isError, true);
      assert.equal(big.content[0]!.text, `rib.stl is larger than ${MAX_FILE_BYTES} bytes, the most part_file returns`);
    } finally {
      rmSync(filesRoot, { recursive: true, force: true });
    }
  });
});

test('part_file returns the path of a file stored by uploadFile, which exists', async () => {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-join-'));
  try {
    const dataRoot = join(root, 'data');
    const filesRoot = join(root, 'files');
    mkdirSync(filesRoot);
    write(dataRoot, 'blueprints/toy-glider/blueprint.json', { schema: 1, id: 'toy-glider', name: 'Toy glider' });
    write(dataRoot, 'blueprints/toy-glider/v1.0/version.json', { schema: 1, id: '1.0', status: 'draft' });
    write(dataRoot, 'blueprints/toy-glider/v1.0/bom.json', {
      schema: 1,
      rows: [{ kind: 'printed', part: 'bracket@2', qty: 1 }],
    });
    write(dataRoot, 'parts/bracket/part.json', {
      schema: 1,
      id: 'bracket',
      name: 'Bracket',
      revisions: [{ revision: 1, files: [{ sha256: `sha256:${HEX}`, name: 'bracket.stl' }] }],
    });
    const store = { dataRoot, filesRoot, approve: async () => true };
    const { sha256 } = await uploadFile(store, {
      part: 'bracket',
      name: 'Bracket.STL',
      bytes: Buffer.from('invented'),
    });
    const reply = await handleMessage(
      dataRoot,
      filesRoot,
      JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'part_file', arguments: { blueprint: 'toy-glider', part: 'bracket' } },
      }),
    );
    const info = (reply?.result as { structuredContent: PartFileInfo }).structuredContent;
    assert.equal(info.files[0]!.path, join(filesRoot, `${sha256.slice(7)}.stl`));
    assert.ok(existsSync(info.files[0]!.path));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('invalid or unmatched input is a tool error, never a path or a crash', async () => {
  await withData(async (root) => {
    const errors = async (name: string, args: unknown) => {
      const out = await call(root, name, args);
      assert.equal(out.isError, true);
      return out.content[0]!.text;
    };
    assert.match(await errors('blueprint_lookup', {}), /blueprint: required/);
    assert.match(await errors('blueprint_lookup', { blueprint: '../etc' }), /blueprint: must be/);
    assert.match(await errors('blueprint_lookup', { blueprint: 'toy-glider', version: '../1' }), /version: must be/);
    assert.match(await errors('blueprint_lookup', { blueprint: 'toy-glider', extra: 1 }), /extra: unknown field/);
    assert.match(await errors('blueprint_lookup', { blueprint: 'ghost' }), /unknown blueprint/);
    assert.match(await errors('blueprint_lookup', { blueprint: 'toy-glider', version: '9.9' }), /no version/);
    assert.match(await errors('part_file', { blueprint: 'toy-glider' }), /at least one/);
    assert.match(await errors('part_file', { blueprint: 'toy-glider', position: 'm5' }), /position: must be/);
    assert.match(await errors('part_file', { blueprint: 'toy-glider', part: 'ghost' }), /no printed part matches/);
    assert.match(
      await errors('part_file', { blueprint: 'toy-glider', part: 'wing-rib', position: 'm9' }),
      /position: must be/,
    );
    // m1 to m4 matches only the rib, but a name-less ask that two rows answer is ambiguous.
    write(root, 'blueprints/toy-glider/v1.10/bom.json', {
      schema: 1,
      rows: [
        { kind: 'printed', part: 'wing-rib@1', qty: 1, positions: ['m1'] },
        { kind: 'printed', part: 'tail-fin@1', qty: 1, positions: ['m1'] },
      ],
    });
    assert.match(await errors('part_file', { blueprint: 'toy-glider', position: 'm1' }), /ambiguous/);
  });
});

test('a bom naming a part missing from the library is a tool error', async () => {
  await withData(async (root) => {
    write(root, 'blueprints/toy-glider/v1.10/bom.json', {
      schema: 1,
      rows: [{ kind: 'printed', part: 'ghost@1', qty: 1 }],
    });
    const out = await call(root, 'blueprint_lookup', { blueprint: 'toy-glider' });
    assert.equal(out.isError, true);
    assert.equal(out.content[0]!.text, 'missing data file: parts/ghost/part.json', 'relative to the data folder');
  });
});

test('the server runs over stdio', async () => {
  await withData(async (root) => {
    const run = spawnSync('node', ['src/mcp.ts', root, '/files'], {
      encoding: 'utf8',
      input:
        '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"part_file","arguments":{"blueprint":"toy-glider","part":"wing-rib"}}}\n',
    });
    assert.equal(run.status, 0);
    assert.match(run.stdout, /wing-rib/);
    assert.equal(spawnSync('node', ['src/mcp.ts'], { encoding: 'utf8' }).status, 2);
  });
});
