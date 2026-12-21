// Invented data only: a made-up "toy-quad" wiring with a toy flight controller, GPS and buzzer; nothing from a real
// build. Tests run across the MCP tool layer and the store, with the owner's questions (2026-12-21) as cases.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { handleMessage } from '../src/mcp.ts';

const WIRING = {
  schema: 1,
  parts: [
    {
      id: 'fc',
      name: 'Toy FC One',
      pads: [
        { id: 'p5v', label: '5V', side: 'front', x: 10, y: 2, wireColor: 'red', awg: 28 },
        { id: 'gnd', label: 'GND', side: 'front', x: 12, y: 2, wireColor: 'black', awg: 28 },
        { id: 'tx2', label: 'TX2', side: 'front', x: 14, y: 2, wireColor: 'yellow', awg: 30 },
        { id: 'rx2', label: 'RX2', side: 'front', x: 16, y: 2, wireColor: 'white', awg: 30 },
        { id: 'bz', label: 'BZ-', side: 'back', x: 3, y: 9 },
        { id: 'vbz', label: '5V', side: 'back', x: 1, y: 9 },
      ],
      connectors: [
        { id: 'connector-1', kind: 'toy-plug', side: 'front', pads: ['p5v', 'gnd', 'tx2', 'rx2'] },
        { id: 'connector-2', kind: 'toy-plug', side: 'back', pads: ['vbz', 'bz'] },
      ],
    },
    {
      id: 'gps',
      name: 'Toy GPS',
      pads: [
        { id: 'vcc', label: 'VCC', side: 'front', x: 1, y: 1 },
        { id: 'g', label: 'G', side: 'front', x: 2, y: 1 },
        { id: 'rx', label: 'RX', side: 'front', x: 3, y: 1 },
        { id: 'tx', label: 'TX', side: 'front', x: 4, y: 1 },
      ],
    },
    {
      id: 'buzzer',
      name: 'Toy buzzer',
      pads: [
        { id: 'minus', label: 'BZ-', side: 'front', x: 1, y: 1 },
        { id: 'plus', label: '5V', side: 'front', x: 2, y: 1 },
      ],
      connectors: [{ id: 'connector-1', kind: 'toy-plug', side: 'front', pads: ['minus', 'plus'] }],
    },
    { id: 'motor-1', name: 'Toy motor', pads: [{ id: 'a', label: 'A' }] },
    { id: 'motor-2', name: 'Toy motor', pads: [{ id: 'a', label: 'A' }] },
  ],
  wires: [
    { from: 'fc.p5v', to: 'gps.vcc' },
    { from: 'gps.g', to: 'fc.gnd' },
    { from: 'fc.tx2', to: 'gps.rx' },
    { from: 'fc.rx2', to: 'gps.tx' },
    { from: 'fc.vbz', to: 'buzzer.plus' },
    { from: 'fc.bz', to: 'buzzer.minus' },
  ],
};

async function withWiring(run: (root: string) => Promise<void>, wiring: unknown = WIRING): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-wiring-'));
  const write = (path: string, value: unknown) => {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), JSON.stringify(value));
  };
  try {
    write('blueprints/toy-quad/blueprint.json', { schema: 1, id: 'toy-quad', name: 'Toy quad' });
    write('blueprints/toy-quad/v1.0/version.json', { schema: 1, id: '1.0', status: 'draft' });
    write('blueprints/toy-quad/v1.0/wiring.json', wiring);
    write('blueprints/toy-quad/v0.9/version.json', { schema: 1, id: '0.9', status: 'draft' });
    await run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

type Out = {
  version: string;
  parts: string[];
  wires: unknown[];
  connectors: { side: string; pads: { label: string }[] }[];
};

async function lookup(root: string, args: unknown) {
  const reply = await handleMessage(
    root,
    '/files',
    JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'wiring_lookup', arguments: args },
    }),
  );
  return (reply?.result ?? {}) as { isError?: boolean; structuredContent: Out; content: { text: string }[] };
}

test('"mostrami le connessioni tra fc e gps": every wire between the two parts, pad to pad, with colour and gauge', async () => {
  await withWiring(async (root) => {
    const out = (await lookup(root, { blueprint: 'toy-quad', between: ['FC', 'gps'] })).structuredContent;
    assert.equal(out.version, '1.0');
    assert.deepEqual(out.wires, [
      {
        from: { part: 'fc', pad: 'p5v', label: '5V', wireColor: 'red', awg: 28 },
        to: { part: 'gps', pad: 'vcc', label: 'VCC' },
      },
      {
        from: { part: 'fc', pad: 'gnd', label: 'GND', wireColor: 'black', awg: 28 },
        to: { part: 'gps', pad: 'g', label: 'G' },
      },
      {
        from: { part: 'fc', pad: 'tx2', label: 'TX2', wireColor: 'yellow', awg: 30 },
        to: { part: 'gps', pad: 'rx', label: 'RX' },
      },
      {
        from: { part: 'fc', pad: 'rx2', label: 'RX2', wireColor: 'white', awg: 30 },
        to: { part: 'gps', pad: 'tx', label: 'TX' },
      },
    ]);
  });
});

test('"l\'alimentazione è il primo da sinistra nell\'uart del fc? e del buzzer?": connectors list pads left to right', async () => {
  await withWiring(async (root) => {
    const fc = (await lookup(root, { blueprint: 'toy-quad', connectorsOf: 'fc', side: 'front' })).structuredContent;
    assert.deepEqual(fc.connectors, [
      {
        part: 'fc',
        id: 'connector-1',
        kind: 'toy-plug',
        side: 'front',
        pads: [
          { pad: 'p5v', label: '5V', wiredTo: ['gps.vcc'] },
          { pad: 'gnd', label: 'GND', wiredTo: ['gps.g'] },
          { pad: 'tx2', label: 'TX2', wiredTo: ['gps.rx'] },
          { pad: 'rx2', label: 'RX2', wiredTo: ['gps.tx'] },
        ],
      },
    ]);
    const buzzer = (await lookup(root, { blueprint: 'toy-quad', connectorsOf: 'Toy buzzer' })).structuredContent;
    assert.deepEqual(
      buzzer.connectors.map((c) => c.pads.map((p) => p.label)),
      [['BZ-', '5V']],
    );
    // Without a side, both sides; the back connector keeps its own order.
    const both = (await lookup(root, { blueprint: 'toy-quad', connectorsOf: 'fc' })).structuredContent;
    assert.deepEqual(
      both.connectors.map((c) => c.side),
      ['front', 'back'],
    );
  });
});

test('a category matches every numbered part, a name matches in any case', async () => {
  await withWiring(async (root) => {
    const out = (await lookup(root, { blueprint: 'toy-quad', connectorsOf: 'motor' })).structuredContent;
    assert.deepEqual(out.parts, ['motor-1', 'motor-2']);
    assert.deepEqual(out.connectors, []);
    const named = (await lookup(root, { blueprint: 'toy-quad', between: ['toy fc one', 'TOY BUZZER'] }))
      .structuredContent;
    assert.equal(named.wires.length, 2);
  });
});

test('invalid input, an unknown part and a version without wiring are tool errors', async () => {
  await withWiring(async (root) => {
    const error = async (args: unknown) => {
      const out = await lookup(root, args);
      assert.equal(out.isError, true, JSON.stringify(args));
      return out.content[0]!.text;
    };
    assert.match(await error({ blueprint: 'toy-quad' }), /between or connectorsOf: exactly one is required/);
    assert.match(
      await error({ blueprint: 'toy-quad', between: ['fc', 'gps'], connectorsOf: 'fc' }),
      /exactly one is required/,
    );
    assert.match(await error({ blueprint: 'toy-quad', between: ['fc'] }), /between: must be two part names/);
    assert.match(await error({ blueprint: 'toy-quad', between: ['fc', 'gps'], side: 'front' }), /side: only with/);
    assert.match(await error({ blueprint: 'toy-quad', connectorsOf: 'fc', side: 'top' }), /side: must be/);
    assert.match(
      await error({ blueprint: 'toy-quad', connectorsOf: 'esc' }),
      /no part "esc"; parts: fc \(Toy FC One\), gps \(Toy GPS\), buzzer \(Toy buzzer\), motor-1 \(Toy motor\), motor-2 \(Toy motor\)/,
    );
    assert.match(await error({ blueprint: 'toy-quad', connectorsOf: 'fc', extra: 1 }), /extra: unknown field/);
    assert.match(
      await error({ blueprint: 'toy-quad', version: '0.9', connectorsOf: 'fc' }),
      /toy-quad 0\.9 has no wiring\.json/,
    );
  });
});
