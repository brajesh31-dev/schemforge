// Invented data only: a made-up "toy-glider" design, nothing from a real blueprint.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { sha256Of, validateFolder } from '../src/validate.ts';

const HASH = `sha256:${'b'.repeat(64)}`;
const BOM = JSON.stringify(
  {
    schema: 1,
    rows: [
      { kind: 'printed', part: 'wing-rib@1', qty: 4 },
      { kind: 'bought', model: 'Invented servo X1', qty: 2 },
    ],
  },
  null,
  2,
);

function write(root: string, path: string, content: string): void {
  const file = join(root, path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, content);
}

// Builds a valid folder; `frozen` pins the BOM by its hash.
function makeFolder(frozen = false): string {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-test-'));
  write(root, 'blueprints/toy-glider/blueprint.json', '{"schema":1,"id":"toy-glider","name":"Toy"}');
  const version = frozen
    ? { schema: 1, id: '1.0', status: 'frozen', bomSha256: sha256Of(Buffer.from(BOM)) }
    : { schema: 1, id: '1.0', status: 'draft' };
  write(root, 'blueprints/toy-glider/v1.0/version.json', JSON.stringify(version));
  write(root, 'blueprints/toy-glider/v1.0/bom.json', BOM);
  write(
    root,
    'parts/wing-rib/part.json',
    JSON.stringify({
      schema: 1,
      id: 'wing-rib',
      name: 'Wing rib',
      revisions: [{ revision: 1, files: [{ sha256: HASH, name: 'rib.stl' }] }],
    }),
  );
  return root;
}

function withFolder(frozen: boolean, run: (root: string) => void): void {
  const root = makeFolder(frozen);
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test('a valid draft folder and a valid frozen folder have no problems', () => {
  withFolder(false, (root) => assert.deepEqual(validateFolder(root), []));
  withFolder(true, (root) => assert.deepEqual(validateFolder(root), []));
});

test('a workflow must name a machine and tools that exist; folder ids match', () => {
  withFolder(false, (root) => {
    const workflow = (machine: string, tool: string) =>
      JSON.stringify({
        schema: 1,
        id: 'plate-2mm',
        name: 'Plate',
        machine,
        material: 'carbon 2 mm',
        steps: [{ name: 'Cut outline', operation: 'cut', tool }],
      });
    const machine = (id: string) => JSON.stringify({ schema: 1, id, name: 'Toy', workAreaMm: { x: 1, y: 1, z: 1 } });
    write(root, 'machines/toy-mill/machine.json', machine('toy-mill'));
    write(root, 'tools/flat-1/tool.json', '{"schema":1,"id":"flat-1","name":"Flat","kind":"end-mill","diameterMm":1}');
    write(root, 'workflows/plate-2mm/workflow.json', workflow('toy-mill', 'flat-1'));
    assert.deepEqual(validateFolder(root), []);

    write(root, 'workflows/plate-2mm/workflow.json', workflow('no-mill', 'no-tool'));
    assert.deepEqual(validateFolder(root), [
      'workflows/plate-2mm/workflow.json: machine: unknown machine "no-mill"',
      'workflows/plate-2mm/workflow.json: steps[0].tool: unknown tool "no-tool"',
    ]);

    write(root, 'tools/flat-1/tool.json', '{"schema":1,"id":"flat-2","name":"Flat","kind":"end-mill","diameterMm":1}');
    write(root, 'machines/toy-mill/machine.json', machine('other'));
    const problems = validateFolder(root);
    assert.ok(problems.includes('tools/flat-1/tool.json: id "flat-2" must match the folder "flat-1"'));
    assert.ok(problems.includes('machines/toy-mill/machine.json: id "other" must match the folder "toy-mill"'));
  });
});

test('a folder with neither parts/ nor blueprints/ fails, so a wrong CI path is not green', () => {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-test-'));
  try {
    assert.deepEqual(validateFolder(root), [`${root}: no parts/ or blueprints/ folder here`]);
    assert.deepEqual(validateFolder(join(root, 'missing')), [
      `${join(root, 'missing')}: no parts/ or blueprints/ folder here`,
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a frozen version rejects a change to its BOM (Q2)', () => {
  withFolder(true, (root) => {
    write(root, 'blueprints/toy-glider/v1.0/bom.json', BOM.replace('"qty": 4', '"qty": 5'));
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/v1.0/bom.json: changed after version v1.0 was frozen',
    ]);
  });
});

test('the same change to a draft version is allowed', () => {
  withFolder(false, (root) => {
    write(root, 'blueprints/toy-glider/v1.0/bom.json', BOM.replace('"qty": 4', '"qty": 5'));
    assert.deepEqual(validateFolder(root), []);
  });
});

test('a BOM naming an unknown part or a missing revision is a problem', () => {
  withFolder(false, (root) => {
    write(
      root,
      'blueprints/toy-glider/v1.0/bom.json',
      JSON.stringify({
        schema: 1,
        rows: [
          { kind: 'printed', part: 'ghost@1', qty: 1 },
          { kind: 'printed', part: 'wing-rib@2', qty: 1 },
          { kind: 'bought', model: 'Invented servo X1', qty: 1 },
        ],
      }),
    );
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/v1.0/bom.json: rows[0].part: unknown part "ghost"',
      'blueprints/toy-glider/v1.0/bom.json: rows[1].part: part "wing-rib" has no revision 2',
    ]);
  });
});

test('a printed BOM row naming a milled part is a problem', () => {
  withFolder(false, (root) => {
    write(
      root,
      'parts/plate/part.json',
      JSON.stringify({
        schema: 1,
        id: 'plate',
        name: 'Plate',
        process: 'milled',
        revisions: [{ revision: 1, files: [], cutFile: { sha256: HASH, name: 'plate.dxf' } }],
      }),
    );
    write(
      root,
      'blueprints/toy-glider/v1.0/bom.json',
      JSON.stringify({ schema: 1, rows: [{ kind: 'printed', part: 'plate@1', qty: 1 }] }),
    );
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/v1.0/bom.json: rows[0].part: part "plate" is milled, not printed',
    ]);
  });
});

test('missing files, malformed JSON and ids that differ from their folder are problems', () => {
  withFolder(false, (root) => {
    rmSync(join(root, 'blueprints/toy-glider/v1.0/bom.json'));
    write(root, 'blueprints/toy-glider/blueprint.json', '{"schema":1,"id":"other","name":"Toy"}');
    write(root, 'blueprints/toy-glider/v1.0/version.json', '{ not json');
    write(
      root,
      'parts/wing-rib/part.json',
      '{"schema":1,"id":"rib","name":"R","revisions":[{"revision":1,"files":[{"sha256":"' +
        HASH +
        '","name":"r.stl"}]}]}',
    );
    assert.deepEqual(validateFolder(root), [
      'parts/wing-rib/part.json: id "rib" must match the folder "wing-rib"',
      'blueprints/toy-glider/blueprint.json: id "other" must match the folder "toy-glider"',
      'blueprints/toy-glider/v1.0/version.json: not valid JSON',
      'blueprints/toy-glider/v1.0/bom.json: file is missing',
    ]);
  });
});

test('a version whose id differs from its folder and a schema error carry their file name', () => {
  withFolder(false, (root) => {
    write(root, 'blueprints/toy-glider/v1.0/version.json', '{"schema":1,"id":"2.0","status":"draft"}');
    write(root, 'blueprints/toy-glider/v1.0/bom.json', '{"schema":1}');
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/v1.0/bom.json: rows: required',
      'blueprints/toy-glider/v1.0/version.json: id "2.0" must match the folder "v1.0" (v<id>)',
    ]);
  });
});

test('the command exits 0 on a valid folder and 1 with the problems on an invalid one', () => {
  withFolder(true, (root) => {
    const out = execFileSync('node', ['src/cli.ts', root], { encoding: 'utf8' });
    assert.equal(out.trim(), 'valid');
    write(root, 'blueprints/toy-glider/v1.0/bom.json', BOM + ' ');
    const bad = spawnSync('node', ['src/cli.ts', root], { encoding: 'utf8' });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /changed after version v1\.0 was frozen/);
    assert.match(bad.stderr, /1 problem\(s\)/);
  });
  const none = spawnSync('node', ['src/cli.ts'], { encoding: 'utf8' });
  assert.equal(none.status, 2);
  assert.match(none.stderr, /usage/);
});

test("the worked example's fields: versions, positions and material", () => {
  withFolder(false, (root) => {
    write(
      root,
      'blueprints/toy-glider/blueprint.json',
      '{"schema":1,"id":"toy-glider","name":"Toy","versions":["1.0"]}',
    );
    write(
      root,
      'blueprints/toy-glider/v1.0/version.json',
      '{"schema":1,"id":"1.0","status":"draft","positions":["m1","m2"]}',
    );
    write(
      root,
      'blueprints/toy-glider/v1.0/bom.json',
      '{"schema":1,"rows":[{"kind":"printed","part":"wing-rib@1","qty":2,"positions":["m1","m2"]}]}',
    );
    write(
      root,
      'parts/wing-rib/part.json',
      JSON.stringify({
        schema: 1,
        id: 'wing-rib',
        name: 'Wing rib',
        revisions: [{ revision: 1, material: 'TPU', files: [{ sha256: HASH, name: 'rib.stl' }] }],
      }),
    );
    assert.deepEqual(validateFolder(root), []);
    write(
      root,
      'blueprints/toy-glider/blueprint.json',
      '{"schema":1,"id":"toy-glider","name":"Toy","versions":["2.0"]}',
    );
    write(
      root,
      'blueprints/toy-glider/v1.0/bom.json',
      '{"schema":1,"rows":[{"kind":"printed","part":"wing-rib@1","qty":2,"positions":["m1","m9"]}]}',
    );
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/blueprint.json: versions does not list "1.0"',
      'blueprints/toy-glider/v1.0/bom.json: rows[0].positions: "m9" is not in version.json positions',
    ]);
  });
});

test('a file name with a folder or .., and the same hash twice, are problems', () => {
  withFolder(false, (root) => {
    write(
      root,
      'parts/wing-rib/part.json',
      JSON.stringify({
        schema: 1,
        id: 'wing-rib',
        name: 'Wing rib',
        revisions: [
          {
            revision: 1,
            files: [
              { sha256: HASH, name: '../../x.stl' },
              { sha256: HASH, name: '..' },
            ],
          },
        ],
      }),
    );
    const problems = validateFolder(root);
    assert.equal(problems.filter((p) => p.includes('.name:')).length, 2);
    assert.ok(problems.some((p) => p.endsWith('files: the same sha256 twice')));
  });
});
