// Invented data only: a made-up "toy-glider" design, nothing from a real blueprint.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  parseBlueprint,
  parseBom,
  parseMachine,
  parsePart,
  parseTool,
  parseVersion,
  parseWorkflow,
  splitPartRef,
} from '../src/schemas.ts';

const HASH = `sha256:${'a'.repeat(64)}`;
const HASH2 = `sha256:${'b'.repeat(64)}`;

function problemsOf(result: { ok: boolean; problems?: string[] }): string[] {
  assert.equal(result.ok, false);
  return result.problems ?? [];
}

test('a valid blueprint, version, BOM and part parse', () => {
  assert.equal(parseBlueprint({ schema: 1, id: 'toy-glider', name: 'Toy glider' }).ok, true);
  assert.equal(parseVersion({ schema: 1, id: '0.1', status: 'draft' }).ok, true);
  assert.equal(parseVersion({ schema: 1, id: '1.0', status: 'frozen', bomSha256: HASH }).ok, true);
  assert.equal(
    parseBom({
      schema: 1,
      rows: [
        { kind: 'printed', part: 'wing-rib@2', qty: 4 },
        { kind: 'bought', model: 'Invented servo X1', qty: 2 },
      ],
    }).ok,
    true,
  );
  assert.equal(
    parsePart({
      schema: 1,
      id: 'wing-rib',
      name: 'Wing rib',
      revisions: [{ revision: 1, files: [{ sha256: HASH, name: 'rib.stl' }] }],
    }).ok,
    true,
  );
});

test('a blueprint rejects a non-object, a bad id, a missing name and unknown fields', () => {
  assert.deepEqual(problemsOf(parseBlueprint([])), ['blueprint.json: must be an object']);
  const problems = problemsOf(parseBlueprint({ schema: 2, id: 'Toy Glider', extra: 1 }));
  assert.ok(problems.includes('name: required'));
  assert.ok(problems.includes('extra: unknown field'));
  assert.ok(problems.includes('schema: must be 1'));
  assert.ok(problems.some((p) => p.startsWith('id: "Toy Glider"')));
});

test('a version needs a known status, a version id and, when frozen, the BOM hash', () => {
  assert.deepEqual(problemsOf(parseVersion(null)), ['version.json: must be an object']);
  assert.ok(
    problemsOf(parseVersion({ schema: 1, id: '0.1', status: 'done' })).includes('status: must be "draft" or "frozen"'),
  );
  assert.ok(problemsOf(parseVersion({ schema: 1, id: 'one', status: 'draft' })).some((p) => p.startsWith('id:')));
  assert.ok(
    problemsOf(parseVersion({ schema: 1, id: '1', status: 'frozen' })).includes(
      'bomSha256: required when status is "frozen"',
    ),
  );
  assert.ok(
    problemsOf(parseVersion({ schema: 1, id: '1', status: 'draft', bomSha256: HASH })).includes(
      'bomSha256: only a frozen version has one',
    ),
  );
  assert.ok(
    problemsOf(parseVersion({ schema: 1, id: '1', status: 'frozen', bomSha256: 'sha256:abc' })).some((p) =>
      p.startsWith('bomSha256:'),
    ),
  );
});

test('a BOM rejects bad rows: kind, part reference, quantity, empty model', () => {
  assert.deepEqual(problemsOf(parseBom('x')), ['bom.json: must be an object']);
  assert.deepEqual(problemsOf(parseBom({ schema: 1, rows: {} })), ['rows: must be an array']);
  const problems = problemsOf(
    parseBom({
      schema: 1,
      rows: [
        7,
        { kind: 'glued', qty: 1 },
        { kind: 'printed', part: 'wing-rib', qty: 0 },
        { kind: 'printed', part: 'wing-rib@0', qty: 1.5 },
        { kind: 'bought', model: ' ', qty: 1, colour: 'red' },
      ],
    }),
  );
  assert.ok(problems.includes('rows[0]: must be an object'));
  assert.ok(problems.includes('rows[1].kind: must be "printed" or "bought"'));
  assert.ok(problems.includes('rows[2].qty: must be an integer of 1 or more'));
  assert.ok(problems.some((p) => p.startsWith('rows[2].part: "wing-rib"')));
  assert.ok(problems.some((p) => p.startsWith('rows[3].part:')));
  assert.ok(problems.includes('rows[3].qty: must be an integer of 1 or more'));
  assert.ok(problems.includes('rows[4].model: must be a non-empty string'));
  assert.ok(problems.includes('rows[4].colour: unknown field'));
});

test('a bought row may name its category and owned count; bad ones are rejected', () => {
  assert.equal(
    parseBom({
      schema: 1,
      rows: [
        { kind: 'bought', model: 'Invented motor', qty: 4, category: 'fpv' },
        { kind: 'bought', model: 'Invented screw', qty: 8, category: 'other', owned: 20 },
        { kind: 'bought', model: 'Invented glue', qty: 1, owned: 0 },
      ],
    }).ok,
    true,
  );
  const problems = problemsOf(
    parseBom({
      schema: 1,
      rows: [
        { kind: 'bought', model: 'A', qty: 1, category: 'toy' },
        { kind: 'bought', model: 'B', qty: 1, owned: -1 },
        { kind: 'bought', model: 'C', qty: 1, owned: 1.5 },
        { kind: 'bought', model: 'D', qty: 1, category: 'rc', owned: 2 },
      ],
    }),
  );
  assert.ok(problems.includes('rows[0].category: must be "fpv", "rc" or "other"'));
  assert.ok(problems.includes('rows[1].owned: must be an integer of 0 or more'));
  assert.ok(problems.includes('rows[2].owned: must be an integer of 0 or more'));
  assert.ok(problems.includes('rows[3].owned: only a row that is not "fpv" or "rc" has one'));
});

test('a part rejects empty revisions, gaps, bad hashes and empty file lists', () => {
  assert.deepEqual(problemsOf(parsePart(1)), ['part.json: must be an object']);
  assert.deepEqual(problemsOf(parsePart({ schema: 1, id: 'p', name: 'P', revisions: [] })), [
    'revisions: must be a non-empty array',
  ]);
  const problems = problemsOf(
    parsePart({
      schema: 1,
      id: 'p',
      name: 'P',
      revisions: [
        'x',
        { revision: 3, files: 'none' },
        { revision: 3 },
        { revision: 4, files: ['y', { sha256: 'sha256:XYZ', name: '' }] },
      ],
    }),
  );
  assert.ok(problems.includes('revisions[0]: must be an object'));
  assert.ok(problems.includes('revisions[1].revision: must be 2 (revisions count up from 1)'));
  assert.ok(problems.includes('revisions[1].files: must be an array'));
  assert.ok(problems.includes('revisions[2].files: required'));
  assert.ok(problems.includes('revisions[3].files[0]: must be an object'));
  assert.ok(problems.some((p) => p.startsWith('revisions[3].files[1].sha256:')));
  assert.ok(problems.includes('revisions[3].files[1].name: must be a non-empty string'));
});

test('a model revision names its source and parameters and has an STL, a 3MF and a STEP', () => {
  const exports = ['stl', '3mf', 'step'].map((ext, i) => ({
    sha256: `sha256:${String(i).repeat(64)}`,
    name: `arm.${ext}`,
  }));
  const model = { source: { sha256: HASH, name: 'arm.py' }, parameters: { length: 40, hole_diameter: 3.4 } };
  const part = (rev: object) => ({
    schema: 1,
    id: 'arm',
    name: 'Arm',
    revisions: [{ revision: 1, files: exports, ...rev }],
  });
  assert.equal(parsePart(part({ model })).ok, true);
  const bad = problemsOf(
    parsePart(
      part({
        files: [exports[0]],
        model: { source: { sha256: HASH, name: 'arm.txt' }, parameters: { Length: 'x', ok: Infinity } },
      }),
    ),
  );
  assert.ok(bad.includes('revisions[0].files: a model revision needs a .3mf export'));
  assert.ok(bad.includes('revisions[0].files: a model revision needs a .step export'));
  assert.ok(bad.some((p) => p.startsWith('revisions[0].model.source.name:')));
  assert.ok(bad.some((p) => p.startsWith('revisions[0].model.parameters.Length: name must match')));
  assert.ok(bad.includes('revisions[0].model.parameters.Length: must be a number'));
  assert.ok(bad.includes('revisions[0].model.parameters.ok: must be a number'));
  assert.ok(
    problemsOf(parsePart(part({ model: { source: model.source, parameters: {} } }))).includes(
      'revisions[0].model.parameters: must be an object with at least one named parameter',
    ),
  );
  assert.ok(problemsOf(parsePart(part({ model: 3 }))).includes('revisions[0].model: must be an object'));
  assert.ok(problemsOf(parsePart(part({ model: {} }))).includes('revisions[0].model.source: required'));
});

// F-008-T03 (a deliberate change: F-006-T01 refused a model on a milled part): a code-CAD plate is milled, so its
// model revision holds the DXF it exported, which is also its cut file, and needs no STL, 3MF or STEP.
test('a milled part may have a model whose exports hold its cut file', () => {
  const model = { source: { sha256: HASH, name: 'plate.py' }, parameters: { length: 60 } };
  const cutFile = { sha256: HASH2, name: 'plate.dxf' };
  const plate = (rev: object) => ({
    schema: 1,
    id: 'plate',
    name: 'Plate',
    process: 'milled',
    revisions: [{ revision: 1, files: [cutFile], model, cutFile, ...rev }],
  });
  assert.equal(parsePart(plate({})).ok, true);
  assert.ok(
    problemsOf(parsePart(plate({ files: [] }))).includes(
      'revisions[0].files: a milled model revision holds its cut file among its exports',
    ),
  );
});

test("a revision's notes are text", () => {
  const part = (rev: object) => ({
    schema: 1,
    id: 'plate',
    name: 'Plate',
    revisions: [{ revision: 1, files: [], ...rev }],
  });
  assert.equal(parsePart(part({ notes: 'Drill 2 mm and 3 mm holes, then cut with the 3 mm end mill.' })).ok, true);
  assert.ok(problemsOf(parsePart(part({ notes: 3 }))).some((p) => p.startsWith('revisions[0].notes:')));
});

test("a part's side and a printed revision's print profile (F-002-T04)", () => {
  const part = (fields: object, rev: object, process?: string) => ({
    schema: 1,
    id: 'foot',
    name: 'Foot',
    ...(process ? { process } : {}),
    ...fields,
    revisions: [
      { revision: 1, files: [], ...rev, ...(process === 'milled' ? { cutFile: { sha256: HASH, name: 'f.dxf' } } : {}) },
    ],
  });
  assert.equal(parsePart(part({ side: 'left' }, { printProfile: 'PETG 0.2 mm' })).ok, true);
  assert.equal(parsePart(part({ side: 'right' }, {})).ok, true);
  assert.ok(problemsOf(parsePart(part({ side: 'none' }, {}))).includes('side: must be "left" or "right"'));
  assert.ok(
    problemsOf(parsePart(part({}, { printProfile: '' }))).some((p) => p.startsWith('revisions[0].printProfile:')),
  );
  assert.ok(
    problemsOf(parsePart(part({}, { printProfile: 'PETG' }, 'milled'))).includes(
      'revisions[0].printProfile: only a printed part has one',
    ),
  );
});

test('a milled part names its cut file by hash; a printed part has none', () => {
  const files = [{ sha256: HASH, name: 'plate.step' }];
  const cutFile = { sha256: HASH, name: 'plate.dxf' };
  const part = (process: string | undefined, rev: object) => ({
    schema: 1,
    id: 'plate',
    name: 'Plate',
    ...(process ? { process } : {}),
    revisions: [{ revision: 1, files, ...rev }],
  });
  assert.equal(parsePart(part('milled', { cutFile })).ok, true);
  assert.equal(parsePart(part('milled', { cutFile: { ...cutFile, name: 'plate.SVG' } })).ok, true);
  assert.equal(parsePart(part('printed', {})).ok, true);
  assert.equal(parsePart(part(undefined, {})).ok, true);
  assert.ok(problemsOf(parsePart(part('milled', {}))).includes('revisions[0].cutFile: required for a milled part'));
  assert.ok(
    problemsOf(parsePart(part('printed', { cutFile }))).includes('revisions[0].cutFile: only a milled part has one'),
  );
  assert.ok(
    problemsOf(parsePart(part(undefined, { cutFile }))).includes('revisions[0].cutFile: only a milled part has one'),
  );
  assert.ok(problemsOf(parsePart(part('carved', {}))).includes('process: must be "printed" or "milled"'));
  const bad = problemsOf(parsePart(part('milled', { cutFile: { sha256: 'sha256:x', name: 'plate.stl', extra: 1 } })));
  assert.ok(bad.some((p) => p.startsWith('revisions[0].cutFile.sha256:')));
  assert.ok(bad.some((p) => p.startsWith('revisions[0].cutFile.name:')));
  assert.ok(bad.includes('revisions[0].cutFile.extra: unknown field'));
  assert.ok(
    problemsOf(parsePart(part('milled', { cutFile: 'plate.dxf' }))).includes('revisions[0].cutFile: must be an object'),
  );
});

test('machine, tool and workflow profiles parse and reject bad data', () => {
  const area = { x: 300, y: 180, z: 45 };
  assert.equal(parseMachine({ schema: 1, id: 'toy-mill', name: 'Toy mill', workAreaMm: area }).ok, true);
  assert.equal(parseTool({ schema: 1, id: 'flat-1', name: 'Flat 1 mm', kind: 'end-mill', diameterMm: 1 }).ok, true);
  const workflow = {
    schema: 1,
    id: 'plate-2mm',
    name: 'Plate 2 mm',
    machine: 'toy-mill',
    material: 'carbon 2 mm',
    steps: [
      { name: 'Drill holes', operation: 'drill', tool: 'drill-3' },
      { name: 'Cut outline', operation: 'cut', tool: 'flat-1' },
    ],
  };
  assert.equal(parseWorkflow(workflow).ok, true);

  assert.deepEqual(problemsOf(parseMachine(1)), ['machine.json: must be an object']);
  const machine = problemsOf(parseMachine({ schema: 1, id: 'm', name: 'M', workAreaMm: { x: 0, y: 'a', w: 1 } }));
  assert.ok(machine.includes('workAreaMm.x: must be a number above 0'));
  assert.ok(machine.includes('workAreaMm.y: must be a number above 0'));
  assert.ok(machine.includes('workAreaMm.z: required'));
  assert.ok(machine.includes('workAreaMm.w: unknown field'));
  assert.ok(
    problemsOf(parseMachine({ schema: 1, id: 'm', name: 'M', workAreaMm: 3 })).includes(
      'workAreaMm: must be an object',
    ),
  );

  assert.deepEqual(problemsOf(parseTool([])), ['tool.json: must be an object']);
  const tool = problemsOf(parseTool({ schema: 1, id: 't', name: 'T', kind: 'saw', diameterMm: -1 }));
  assert.ok(tool.includes('kind: must be "end-mill", "drill" or "v-bit"'));
  assert.ok(tool.includes('diameterMm: must be a number above 0'));

  assert.deepEqual(problemsOf(parseWorkflow(null)), ['workflow.json: must be an object']);
  assert.ok(problemsOf(parseWorkflow({ ...workflow, steps: [] })).includes('steps: must be a non-empty array'));
  const steps = problemsOf(
    parseWorkflow({ ...workflow, steps: [7, { name: '', operation: 'glue', tool: 'Bad Tool' }] }),
  );
  assert.ok(steps.includes('steps[0]: must be an object'));
  assert.ok(steps.includes('steps[1].name: must be a non-empty string'));
  assert.ok(steps.includes('steps[1].operation: must be "drill" or "cut"'));
  assert.ok(steps.some((p) => p.startsWith('steps[1].tool:')));
});

test('splitPartRef reads id@revision and refuses anything else', () => {
  assert.deepEqual(splitPartRef('wing-rib@12'), { id: 'wing-rib', revision: 12 });
  assert.throws(() => splitPartRef('wing-rib'), /not a part reference/);
});

test('a revision may list no files yet (a part the owner has no model of)', () => {
  const part = {
    schema: 1,
    id: 'tpu-foot',
    name: 'TPU foot',
    revisions: [{ revision: 1, files: [], material: 'TPU' }],
  };
  assert.equal(parsePart(part).ok, true);
  assert.ok(
    problemsOf(
      parsePart({
        ...part,
        revisions: [
          { revision: 1, files: [], model: { source: { sha256: HASH, name: 'a.py' }, parameters: { w: 1 } } },
        ],
      }),
    ).includes('revisions[0].files: a model revision needs a .stl export'),
  );
});
