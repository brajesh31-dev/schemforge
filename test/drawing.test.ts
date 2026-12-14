// Invented data only: a made-up "toy-glider" with a toy board; nothing from a real blueprint.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { parseLayout, parseWiring } from '../src/schemas.ts';
import { validateFolder } from '../src/validate.ts';

const WIRING = {
  schema: 1,
  parts: [
    {
      id: 'toy-board',
      name: 'Toy board',
      pads: [
        { id: 'm1', label: 'M1' },
        { id: 'gnd', label: 'GND' },
      ],
    },
    { id: 'toy-motor-a', name: 'Toy motor A', pads: [{ id: 'w1', label: 'Wire 1' }] },
  ],
  wires: [{ from: 'toy-board.m1', to: 'toy-motor-a.w1' }],
};

const LAYOUT = {
  schema: 1,
  positions: [
    // x forward, y right, millimetres from the frame centre (aircraft convention, owner 2026-12-14)
    { id: 'm1', x: -40, y: 40 },
    { id: 'm2', x: 40, y: 40 },
    { id: 'm3', x: -40, y: -40 },
    { id: 'm4', x: 40, y: -40 },
  ],
  stacks: [{ id: 'main', parts: ['toy-board'] }],
};

function problemsOf(result: { ok: boolean; problems?: string[] }): string[] {
  assert.equal(result.ok, false);
  return result.problems ?? [];
}

test('a valid wiring and layout parse', () => {
  assert.equal(parseWiring(WIRING).ok, true);
  assert.equal(parseLayout(LAYOUT).ok, true);
});

test('wiring rejects a non-object, missing and unknown fields, duplicates and empty pads', () => {
  assert.deepEqual(problemsOf(parseWiring(null)), ['wiring.json: must be an object']);
  assert.deepEqual(problemsOf(parseWiring({ schema: 2, extra: 1 })), [
    'parts: required',
    'wires: required',
    'extra: unknown field',
    'schema: must be 1',
  ]);
  const bad = parseWiring({
    schema: 1,
    parts: [
      { id: 'a', name: 'A', pads: [] },
      {
        id: 'a',
        name: 'A',
        pads: [
          { id: 'p', label: 'P' },
          { id: 'p', label: '' },
        ],
      },
    ],
    wires: [],
  });
  assert.deepEqual(problemsOf(bad), [
    'parts[0].pads: must be a non-empty array',
    'parts[1].id: "a" twice',
    'parts[1].pads[1].label: must be a non-empty string',
    'parts[1].pads[1].id: "p" twice',
  ]);
});

test('a wire must join two different pads that exist', () => {
  const wires = [
    { from: 'toy-board.m1', to: 'toy-board.m1' },
    { from: 'toy-board.nope', to: 'ghost.w1' },
    { from: 'not a pad', to: 'toy-board.gnd' },
    { from: 'toy-board.m1', to: 'toy-motor-a.w1' },
    { from: 'toy-motor-a.w1', to: 'toy-board.m1' },
  ];
  assert.deepEqual(problemsOf(parseWiring({ ...WIRING, wires })), [
    'wires[0].to: a wire needs two pads',
    'wires[1].from: unknown pad "toy-board.nope"',
    'wires[1].to: unknown pad "ghost.w1"',
    'wires[2].from: "not a pad" does not match /^([a-z0-9]+(?:-[a-z0-9]+)*)\\.([a-z0-9]+(?:-[a-z0-9]+)*)$/',
    'wires[4]: joins the same pads as an earlier wire',
  ]);
  assert.deepEqual(problemsOf(parseWiring({ ...WIRING, parts: [], wires: [] })), ['parts: must be a non-empty array']);
});

test('layout needs m1 to m4 in Betaflight order, numeric coordinates and distinct stacks', () => {
  assert.deepEqual(problemsOf(parseLayout([])), ['layout.json: must be an object']);
  assert.deepEqual(problemsOf(parseLayout({ ...LAYOUT, positions: [] })), [
    'positions: must be an array of the four motors m1 to m4',
  ]);
  const swapped = [LAYOUT.positions[1], LAYOUT.positions[0], LAYOUT.positions[2], { id: 'm4', x: '1', y: 2 }];
  assert.deepEqual(problemsOf(parseLayout({ ...LAYOUT, positions: swapped })), [
    'positions[0].id: must be "m1" (Betaflight order m1 to m4)',
    'positions[1].id: must be "m2" (Betaflight order m1 to m4)',
    'positions[3].x: must be a number',
  ]);
  // Each motor sits in its own quadrant of x forward, y right; a flipped sign or a zero is refused.
  const sides = ['rear right', 'front right', 'rear left', 'front left'];
  LAYOUT.positions.forEach((motor, i) => {
    for (const wrong of [
      { ...motor, x: -motor.x },
      { ...motor, y: -motor.y },
      { ...motor, x: 0 },
      { ...motor, y: 0 },
    ]) {
      const positions = LAYOUT.positions.map((p, j) => (j === i ? wrong : p));
      assert.deepEqual(problemsOf(parseLayout({ ...LAYOUT, positions })), [
        `positions[${i}]: ${motor.id} is ${sides[i]}, so x must be ${motor.x > 0 ? 'above' : 'below'} 0 and y ${motor.y > 0 ? 'above' : 'below'} 0 (x forward, y right)`,
      ]);
    }
  });
  const stacks = [
    { id: 'main', parts: ['toy-board', 'toy-board'] },
    { id: 'main', parts: [] },
  ];
  assert.deepEqual(problemsOf(parseLayout({ ...LAYOUT, stacks })), [
    'stacks[0].parts: must be a non-empty list of distinct names matching /^[a-z0-9]+(?:-[a-z0-9]+)*$/',
    'stacks[1].id: "main" twice',
    'stacks[1].parts: must be a non-empty list of distinct names matching /^[a-z0-9]+(?:-[a-z0-9]+)*$/',
  ]);
});

function write(root: string, path: string, content: unknown): void {
  const file = join(root, path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, JSON.stringify(content));
}

test('across the folder: the drawing files are optional, parse, and layout stacks name wiring parts', () => {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-test-'));
  try {
    write(root, 'blueprints/toy-glider/blueprint.json', { schema: 1, id: 'toy-glider', name: 'Toy' });
    write(root, 'blueprints/toy-glider/v1.0/version.json', { schema: 1, id: '1.0', status: 'draft' });
    write(root, 'blueprints/toy-glider/v1.0/bom.json', { schema: 1, rows: [] });
    assert.deepEqual(validateFolder(root), []);

    write(root, 'blueprints/toy-glider/v1.0/wiring.json', WIRING);
    write(root, 'blueprints/toy-glider/v1.0/layout.json', LAYOUT);
    assert.deepEqual(validateFolder(root), []);

    write(root, 'blueprints/toy-glider/v1.0/layout.json', {
      ...LAYOUT,
      stacks: [{ id: 'main', parts: ['ghost'] }],
    });
    write(root, 'blueprints/toy-glider/v1.0/wiring.json', { schema: 1, parts: [WIRING.parts[0]] });
    assert.deepEqual(validateFolder(root), ['blueprints/toy-glider/v1.0/wiring.json: wires: required']);

    write(root, 'blueprints/toy-glider/v1.0/wiring.json', { ...WIRING, parts: [WIRING.parts[0]], wires: [] });
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/v1.0/layout.json: stacks[0].parts: "ghost" is not in wiring.json',
    ]);

    rmSync(join(root, 'blueprints/toy-glider/v1.0/wiring.json'));
    assert.deepEqual(validateFolder(root), ['blueprints/toy-glider/v1.0/layout.json: wiring.json is missing']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
