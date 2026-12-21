// Invented data only: a made-up two-board "toy quad" page with the same structure as a saved
// DIYFPV builder page (Next.js rows in a `self.__next_f.push` script), nothing from a real build.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { importDiyfpv, motorLayout } from '../src/diyfpv.ts';
import { parseLayout, parseWiring } from '../src/schemas.ts';

const pad = (id: string, label: string) => ({ id, side: 'front', x: 1, y: 1, w: 2, h: 2, shape: 'rect', label });
const board = { id: 'toy-board', name: 'Toy board A', category: 'fc', pads: [pad('p1', 'VBAT'), pad('p2', 'M1')] };
const motor = { id: 'toy-motor', name: 'Toy motor', category: 'motor', pads: [pad('a', 'A'), pad('b', 'B')] };

type End = [string, string];
function page(wires: [End, End][], placements = ['u1:toy-board', 'u2:toy-motor', 'u3:toy-motor']): string {
  const doc = {
    schemaVersion: 1,
    placements: placements.map((p) => {
      const [id, partId] = p.split(':');
      return { id, partId, x: 0, y: 0, rotation: 0, side: 'front' };
    }),
    wires: wires.map(([from, to], i) => ({
      id: `w${i}`,
      from: { placementId: from[0], padId: from[1] },
      to: { placementId: to[0], padId: to[1] },
      waypoints: [],
    })),
  };
  // One part definition in a row of its own, the other inline in the query state, as on the page.
  const rows = [
    '0:["$","div",null,{}]',
    '1a:T12,not a JSON row',
    `1d:${JSON.stringify(board)}`,
    `1b:["$","main",null,{"viewerState":{"queries":[{"state":{"data":{"title":"Toy","doc":${JSON.stringify(doc)}}}},{"state":{"data":"$1d"}},{"state":{"data":${JSON.stringify(motor)}}}]}}]`,
  ];
  const push = JSON.stringify([1, rows.join('\n') + '\n']);
  return `<!DOCTYPE html><html><body><script>self.__next_f.push([0])</script><script>self.__next_f.push(${push})</script></body></html>`;
}

test('imports parts, pads and wires into a valid wiring.json', () => {
  const { wiring, skipped } = importDiyfpv(
    page([
      [
        ['u1', 'p2'],
        ['u2', 'a'],
      ],
      [
        ['u1', 'p1'],
        ['u3', 'b'],
      ],
    ]),
  );
  assert.deepEqual(skipped, []);
  assert.deepEqual(
    wiring.parts.map((part) => [part.id, part.name, part.pads.length]),
    [
      ['fc', 'Toy board A', 2],
      ['motor-1', 'Toy motor', 2],
      ['motor-2', 'Toy motor', 2],
    ],
  );
  assert.deepEqual(wiring.parts[0]!.pads, [
    { id: 'p1', label: 'VBAT' },
    { id: 'p2', label: 'M1' },
  ]);
  assert.deepEqual(wiring.wires, [
    { from: 'fc.p2', to: 'motor-1.a' },
    { from: 'fc.p1', to: 'motor-2.b' },
  ]);
  assert.equal(parseWiring(wiring).ok, true);
});

test('a wire to a pad the part does not have is skipped and named', () => {
  const { wiring, skipped } = importDiyfpv(
    page([
      [
        ['u1', 'p1'],
        ['u2', 'gone'],
      ],
      [
        ['u1', 'p2'],
        ['u2', 'a'],
      ],
    ]),
  );
  assert.deepEqual(skipped, ['wire 1: unknown pad motor-1.gone']);
  assert.equal(wiring.wires.length, 1);
  assert.equal(parseWiring(wiring).ok, true);
});

test('a page without a build, or with a placement of an unknown part, is refused', () => {
  assert.throws(() => importDiyfpv('<html><body>saved too early</body></html>'), /no DIYFPV build/);
  assert.throws(() => importDiyfpv(page([], ['u1:toy-board', 'u9:no-such-part'])), /no part definition no-such-part/);
});

test('motorLayout puts m1 to m4 in Betaflight order around the frame centre', () => {
  const layout = motorLayout(80, 90);
  assert.deepEqual(
    layout.positions.map((p) => [p.id, p.x, p.y]),
    [
      ['m1', -80, 90],
      ['m2', 80, 90],
      ['m3', -80, -90],
      ['m4', 80, -90],
    ],
  );
  assert.equal(parseLayout(layout).ok, true);
});

test('the command writes wiring.json and layout.json that the validator accepts, and refuses bad offsets', () => {
  const dir = mkdtempSync(join(tmpdir(), 'blueprints-diyfpv-'));
  try {
    const file = join(dir, 'page.html');
    writeFileSync(
      file,
      page([
        [
          ['u1', 'p2'],
          ['u2', 'a'],
        ],
      ]),
    );
    const out = join(dir, 'v1');
    const ok = spawnSync(process.execPath, ['src/diyfpv-cli.ts', file, out, '--motors', '80,90'], { encoding: 'utf8' });
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /3 parts, 6 pads, 1 wires \(0 skipped\); layout\.json: m1 to m4/);
    assert.equal(parseWiring(JSON.parse(readFileSync(join(out, 'wiring.json'), 'utf8'))).ok, true);
    assert.equal(parseLayout(JSON.parse(readFileSync(join(out, 'layout.json'), 'utf8'))).ok, true);

    const bad = spawnSync(process.execPath, ['src/diyfpv-cli.ts', file, join(dir, 'v2'), '--motors', '-80,90'], {
      encoding: 'utf8',
    });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /layout\.json: positions\[0\]: m1 is rear right/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
