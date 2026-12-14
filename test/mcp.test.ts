// Invented data only: a made-up "toy-glider" design. Tests run across the MCP tool layer and the store.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { handleMessage } from '../src/mcp.ts';
import type { BlueprintInfo, PartFileInfo } from '../src/store.ts';

const HEX = 'c'.repeat(64);
const HEX2 = 'd'.repeat(64);

function write(root: string, path: string, value: unknown): void {
  const file = join(root, path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, JSON.stringify(value));
}

function withData(run: (root: string) => void): void {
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
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function call(root: string, name: string, args: unknown) {
  const reply = handleMessage(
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

test('tools/list offers blueprint_lookup and part_file; initialize answers; a notification gets no reply', () => {
  const list = handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":1,"method":"tools/list"}');
  assert.deepEqual(
    (list?.result as { tools: { name: string }[] }).tools.map((t) => t.name),
    ['blueprint_lookup', 'part_file'],
  );
  assert.ok(handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":2,"method":"initialize"}')?.result);
  assert.equal(handleMessage('/x', '/y', '{"jsonrpc":"2.0","method":"notifications/initialized"}'), undefined);
  assert.equal(handleMessage('/x', '/y', 'not json')?.error?.code, -32700);
  assert.equal(handleMessage('/x', '/y', '[1]')?.error?.code, -32600);
  assert.equal(handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":3,"method":"nope"}')?.error?.code, -32601);
});

test('a malformed request, an unknown tool and an unexpected failure are protocol errors', () => {
  const code = (line: string) => handleMessage('/x', '/y', line)?.error?.code;
  assert.equal(code('{"id":1,"method":"ping"}'), -32600);
  assert.equal(code('{"jsonrpc":"2.0","id":{},"method":"ping"}'), -32600);
  assert.deepEqual(handleMessage('/x', '/y', '{"jsonrpc":"2.0","id":0,"method":"ping"}'), {
    jsonrpc: '2.0',
    id: 0,
    result: {},
  });
  assert.equal(code('{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"nope","arguments":{}}}'), -32602);
  withData((root) => {
    // A blueprint folder that can be entered but not listed makes the store throw something that is not a tool error.
    const base = join(root, 'blueprints/toy-glider');
    chmodSync(base, 0o100);
    try {
      const reply = handleMessage(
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

test('blueprint_lookup returns the newest version with counts, materials and positions', () => {
  withData((root) => {
    const out = call(root, 'blueprint_lookup', { blueprint: 'toy-glider' }).structuredContent;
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
      call(root, 'blueprint_lookup', { blueprint: 'toy-glider', version: '1.9' }).structuredContent.version,
      '1.9',
    );
  });
});

test('part_file resolves by name, id or position and returns hash-named paths', () => {
  withData((root) => {
    const byName = call(root, 'part_file', { blueprint: 'toy-glider', part: 'tail FIN' }).structuredContent;
    assert.equal(byName.revision, 2);
    assert.equal(byName.files[0].name, 'fin.stl');
    assert.equal(byName.files[0].path, `/files/${'e'.repeat(64)}`);
    const byPosition = call(root, 'part_file', { blueprint: 'toy-glider', position: 'm3' }).structuredContent;
    assert.equal(byPosition.part, 'wing-rib');
    assert.equal(byPosition.files[0].path, `/files/${HEX}`);
    assert.equal(
      call(root, 'part_file', { blueprint: 'toy-glider', part: 'wing-rib', position: 'm2' }).isError,
      undefined,
    );
  });
});

test('invalid or unmatched input is a tool error, never a path or a crash', () => {
  withData((root) => {
    const errors = (name: string, args: unknown) => {
      const out = call(root, name, args);
      assert.equal(out.isError, true);
      return out.content[0]!.text;
    };
    assert.match(errors('blueprint_lookup', {}), /blueprint: required/);
    assert.match(errors('blueprint_lookup', { blueprint: '../etc' }), /blueprint: must be/);
    assert.match(errors('blueprint_lookup', { blueprint: 'toy-glider', version: '../1' }), /version: must be/);
    assert.match(errors('blueprint_lookup', { blueprint: 'toy-glider', extra: 1 }), /extra: unknown field/);
    assert.match(errors('blueprint_lookup', { blueprint: 'ghost' }), /unknown blueprint/);
    assert.match(errors('blueprint_lookup', { blueprint: 'toy-glider', version: '9.9' }), /no version/);
    assert.match(errors('part_file', { blueprint: 'toy-glider' }), /at least one/);
    assert.match(errors('part_file', { blueprint: 'toy-glider', position: 'm5' }), /position: must be/);
    assert.match(errors('part_file', { blueprint: 'toy-glider', part: 'ghost' }), /no printed part matches/);
    assert.match(
      errors('part_file', { blueprint: 'toy-glider', part: 'wing-rib', position: 'm9' }),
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
    assert.match(errors('part_file', { blueprint: 'toy-glider', position: 'm1' }), /ambiguous/);
  });
});

test('a bom naming a part missing from the library is a tool error', () => {
  withData((root) => {
    write(root, 'blueprints/toy-glider/v1.10/bom.json', {
      schema: 1,
      rows: [{ kind: 'printed', part: 'ghost@1', qty: 1 }],
    });
    const out = call(root, 'blueprint_lookup', { blueprint: 'toy-glider' });
    assert.equal(out.isError, true);
    assert.equal(out.content[0]!.text, 'missing data file: parts/ghost/part.json', 'relative to the data folder');
  });
});

test('the server runs over stdio', () => {
  withData((root) => {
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
