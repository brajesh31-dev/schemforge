// Invented data only: a made-up "toy-glider" design, nothing from a real blueprint.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseBlueprint, parseBom, parsePart, parseVersion, splitPartRef } from '../src/schemas.ts';

const HASH = `sha256:${'a'.repeat(64)}`;

function problemsOf(result: { ok: boolean; problems?: string[] }): string[] {
  assert.equal(result.ok, false);
  return result.problems ?? [];
}

test('a valid blueprint, version, BOM and part parse', () => {
  assert.equal(parseBlueprint({ schema: 1, id: 'toy-glider', name: 'Toy glider' }).ok, true);
  assert.equal(parseVersion({ schema: 1, id: 'v0.1', status: 'draft' }).ok, true);
  assert.equal(parseVersion({ schema: 1, id: 'v1.0', status: 'frozen', bomSha256: HASH }).ok, true);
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
    problemsOf(parseVersion({ schema: 1, id: 'v0.1', status: 'done' })).includes('status: must be "draft" or "frozen"'),
  );
  assert.ok(problemsOf(parseVersion({ schema: 1, id: 'one', status: 'draft' })).some((p) => p.startsWith('id:')));
  assert.ok(
    problemsOf(parseVersion({ schema: 1, id: 'v1', status: 'frozen' })).includes(
      'bomSha256: required when status is "frozen"',
    ),
  );
  assert.ok(
    problemsOf(parseVersion({ schema: 1, id: 'v1', status: 'draft', bomSha256: HASH })).includes(
      'bomSha256: only a frozen version has one',
    ),
  );
  assert.ok(
    problemsOf(parseVersion({ schema: 1, id: 'v1', status: 'frozen', bomSha256: 'sha256:abc' })).some((p) =>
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
        { revision: 3, files: [] },
        { revision: 3 },
        { revision: 4, files: ['y', { sha256: 'sha256:XYZ', name: '' }] },
      ],
    }),
  );
  assert.ok(problems.includes('revisions[0]: must be an object'));
  assert.ok(problems.includes('revisions[1].revision: must be 2 (revisions count up from 1)'));
  assert.ok(problems.includes('revisions[1].files: must be a non-empty array'));
  assert.ok(problems.includes('revisions[2].files: required'));
  assert.ok(problems.includes('revisions[3].files[0]: must be an object'));
  assert.ok(problems.some((p) => p.startsWith('revisions[3].files[1].sha256:')));
  assert.ok(problems.includes('revisions[3].files[1].name: must be a non-empty string'));
});

test('splitPartRef reads id@revision and refuses anything else', () => {
  assert.deepEqual(splitPartRef('wing-rib@12'), { id: 'wing-rib', revision: 12 });
  assert.throws(() => splitPartRef('wing-rib'), /not a part reference/);
});
