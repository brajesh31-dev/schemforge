// Invented data only: a made-up "toy-glider" model and invented AVL output, nothing from a real blueprint.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import {
  aeroInputsHash,
  avlSession,
  checkAero,
  firstControl,
  parseAvlOutput,
  plausibilityWarnings,
  setReference,
  summaryLine,
} from '../src/aero.ts';
import { parseAeroInputs, type AeroInputs } from '../src/schemas.ts';
import { validateFolder } from '../src/validate.ts';

const MODEL = [
  'Toy glider',
  '#Mach',
  '0.0',
  '#IYsym IZsym Zsym',
  '0 0 0.0',
  '#Sref Cref Bref',
  '0.20000 0.2000 1.0000',
  '#Xref Yref Zref',
  '0.0500 0.0 0.0',
  '#',
  'SURFACE',
  'Wing',
  'SECTION',
  '0.0 0.0 0.0 0.2 0.0',
  'CONTROL',
  'flap 1.0 0.75 0.0 0.0 0.0 1.0',
  '',
].join('\n');

const INPUTS = { schema: 1, model: 'toy.avl', massKg: 0.5, speedMs: 10, cgXm: 0.04, cd0: 0.02 };

// What AVL prints for one run, trimmed to the lines the parser reads.
function output(alpha: number, withXnp: boolean): string {
  return [
    `  Alpha =   ${alpha.toFixed(5)}     pb/2V =  -0.00000`,
    '  CYtot =   0.00000     Cmtot =  -0.01000',
    `  CLtot =   ${(0.1 * alpha).toFixed(5)}`,
    '  CDtot =   0.03000',
    '  CDvis =   0.02000     CDind = 0.0100000',
    '   flap            =   1.50000',
    ...(withXnp ? [' Neutral point  Xnp =   0.070000'] : []),
    ' .OPER (case 1/1)   c>  ',
  ].join('\n');
}

function write(root: string, path: string, content: string): void {
  const file = join(root, path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, content);
}

// Replaces the stand-in `avl` with a shell script that reads the session and then runs `body`.
function fakeAvl(root: string, body: string): void {
  write(root, 'bin/avl', `#!/bin/sh\ncat > /dev/null\n${body}\n`);
  chmodSync(join(root, 'bin/avl'), 0o755);
}

// A valid data folder whose version holds aero/; `fakeAvl` is a stand-in `avl` command on a PATH folder.
function makeFolder(avlOutput = output(3, true)): { root: string; version: string; bin: string } {
  const root = mkdtempSync(join(tmpdir(), 'blueprints-aero-test-'));
  write(root, 'blueprints/toy-glider/blueprint.json', '{"schema":1,"id":"toy-glider","name":"Toy"}');
  write(root, 'blueprints/toy-glider/v1.0/version.json', '{"schema":1,"id":"1.0","status":"draft"}');
  write(root, 'blueprints/toy-glider/v1.0/bom.json', '{"schema":1,"rows":[]}');
  write(root, 'blueprints/toy-glider/v1.0/aero/toy.avl', MODEL);
  write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', JSON.stringify(INPUTS));
  const bin = join(root, 'bin');
  fakeAvl(root, `cat <<'EOF'\n${avlOutput}\nEOF`);
  return { root, version: join(root, 'blueprints/toy-glider/v1.0'), bin };
}

test('AVL output: the last printed value of each quantity, the trim control by name, the neutral point', () => {
  const text = output(2, false) + '\n' + output(4, true);
  assert.deepEqual(parseAvlOutput(text, 'flap'), {
    alpha: 4,
    cl: 0.4,
    cd: 0.03,
    cdi: 0.01,
    cm: -0.01,
    elevator: 1.5,
    xnp: 0.07,
  });
  assert.equal(parseAvlOutput(output(2, false), 'flap').xnp, undefined);
  assert.throws(() => parseAvlOutput(output(2, false), 'elevator'), /no elevator/);
  assert.throws(() => parseAvlOutput('', 'flap'), /no alpha/);
});

test('the model gets the CG as Xref and CD0 as CDp, inserted when the model has none', () => {
  const inserted = setReference(MODEL, 0.04, 0.02);
  assert.deepEqual(inserted.reference, { sref: 0.2, cref: 0.2, bref: 1 });
  assert.match(inserted.avl, /#Xref Yref Zref\n0\.04 0\.0 0\.0\n0\.02\n#\nSURFACE/);
  const withCdp = MODEL.replace('#\nSURFACE', '#CDp\n0.0\n#\nSURFACE');
  assert.match(setReference(withCdp, 0.04, 0.02).avl, /0\.04 0\.0 0\.0\n#CDp\n0\.02\n#\nSURFACE/);
  assert.throws(() => setReference('Title\n0.0\n', 0.04, 0.02), /header incomplete/);
  assert.equal(firstControl(MODEL), 'flap');
  assert.throws(() => firstControl('Title\nSURFACE\n'), /no CONTROL/);
});

test('a session trims the first control for zero moment and prints the stability derivatives', () => {
  assert.equal(avlSession({ alpha: -2 }), 'oper\na a -2\nx\n\nquit\n');
  assert.equal(avlSession({ cl: 0.3 }), 'oper\na c 0.3\nd1 pm 0\nx\nst\n\n\nquit\n');
});

test('aero inputs: every field required, numbers above 0, the model an .avl file', () => {
  assert.equal(parseAeroInputs(INPUTS).ok, true);
  const bad = parseAeroInputs({ schema: 2, model: '../x.avl', massKg: 0, speedMs: '10', cgXm: -1, extra: 1 });
  assert.equal(bad.ok, false);
  if (bad.ok) return;
  assert.deepEqual(bad.problems, [
    'cd0: required',
    'extra: unknown field',
    'schema: must be 1',
    'model: "../x.avl" does not match /^(?!\\.\\.?$)[^/\\\\]+\\.avl$/',
    'massKg: must be a number above 0',
    'speedMs: must be a number above 0',
    'cgXm: must be a number above 0',
  ]);
  assert.deepEqual(parseAeroInputs([]), { ok: false, problems: ['inputs.json: must be an object'] });
  assert.equal(parseAeroInputs({ ...INPUTS, assumptions: 'Mass and CG.' }).ok, true);
  assert.deepEqual(parseAeroInputs({ ...INPUTS, assumptions: ' ' }), {
    ok: false,
    problems: ['assumptions: must be a non-empty string'],
  });
});

test('the command writes the results note, the validator accepts it, and a changed aero/ file fails until a rerun', () => {
  const { root, version, bin } = makeFolder();
  try {
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/v1.0/notes/aero-results.md: file is missing (run node src/aero-cli.ts)',
    ]);
    const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
    const run = spawnSync('node', ['src/aero-cli.ts', version], { encoding: 'utf8', env });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stderr, '', 'plausible inputs: no warning');
    assert.match(run.stdout, /^Neutral point 70 mm, CG 40 mm, static margin 15\.0% of the mean chord; cruise 10 m\/s/);
    const note = readFileSync(join(version, 'notes/aero-results.md'), 'utf8');
    assert.match(note, /\*\*Summary:\*\* Neutral point 70 mm/);
    assert.match(note, /\| Profile drag CD0, added to every case \| 0\.02 \|/);
    assert.doesNotMatch(note, /Assumed until measured/);
    assert.equal(note.match(/^\| -?\d+ \| 0\.300 \|/gm)?.length, 9, 'one polar row per alpha');
    assert.deepEqual(validateFolder(root), []);

    write(
      root,
      'blueprints/toy-glider/v1.0/aero/inputs.json',
      JSON.stringify({ ...INPUTS, assumptions: 'Mass and CG.' }),
    );
    assert.equal(spawnSync('node', ['src/aero-cli.ts', version], { encoding: 'utf8', env }).status, 0);
    assert.match(
      readFileSync(join(version, 'notes/aero-results.md'), 'utf8'),
      /\*\*Summary:\*\* Neutral point 70 mm.*\n\n\*\*Assumed until measured:\*\* Mass and CG\.\n/,
    );
    assert.deepEqual(validateFolder(root), []);

    write(root, 'blueprints/toy-glider/v1.0/aero/toy.avl', MODEL.replace('0.2000 1.0000', '0.2000 1.2000'));
    assert.deepEqual(validateFolder(root), [
      'blueprints/toy-glider/v1.0/notes/aero-results.md: aero/ changed since the results were written (rerun node src/aero-cli.ts)',
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('implausible mass or CG warns: wing loading outside 5-200 g/dm², static margin outside 0-30%', () => {
  const reference = { sref: 0.2, cref: 0.2, bref: 1 };
  const inputs = INPUTS as AeroInputs;
  assert.deepEqual(plausibilityWarnings(inputs, reference, 0.07), []);
  assert.deepEqual(plausibilityWarnings({ ...inputs, massKg: 0.1 }, reference, 0.04), [], 'edges are plausible');
  assert.deepEqual(plausibilityWarnings({ ...inputs, massKg: 4 }, reference, 0.1), []);
  assert.deepEqual(plausibilityWarnings({ ...inputs, massKg: 365 }, reference), [
    'warning: massKg 365 on 0.2 m² is a wing loading of 18250.0 g/dm², outside 5-200 g/dm²: check the mass is in kg',
  ]);
  assert.match(plausibilityWarnings({ ...inputs, massKg: 0.0365 }, reference)[0], /wing loading of 1\.8 g\/dm²/);
  assert.deepEqual(plausibilityWarnings({ ...inputs, cgXm: 40 }, reference, 0.07), [
    'warning: cgXm 40 gives a static margin of -19965.0% of the 0.2 m chord, outside 0-30%: check the CG is in ' +
      "metres from the model's origin",
  ]);
  assert.match(plausibilityWarnings({ ...inputs, cgXm: 0.005 }, reference, 0.07)[0], /static margin of 32\.5%/);
  assert.deepEqual(plausibilityWarnings({ ...inputs, cgXm: 40 }, reference), [], 'no neutral point, no CG check');
  for (const bad of [NaN, Infinity, 0, -0.2])
    assert.deepEqual(plausibilityWarnings(inputs, { sref: bad, cref: bad, bref: 1 }, 0.07), [
      'warning: cannot check wing loading: reference area or chord missing',
      'warning: cannot check static margin: reference area or chord missing',
    ]);
});

test('the command warns on implausible inputs and still writes the note', () => {
  const { root, version, bin } = makeFolder();
  try {
    write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', JSON.stringify({ ...INPUTS, massKg: 365, cgXm: 40 }));
    const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
    const run = spawnSync('node', ['src/aero-cli.ts', version], { encoding: 'utf8', env });
    assert.equal(run.status, 0, run.stderr);
    const lines = run.stderr.trim().split('\n');
    assert.equal(lines.length, 2);
    assert.match(lines[0], /^warning: massKg 365 /);
    assert.match(lines[1], /^warning: cgXm 40 /);
    assert.match(run.stdout, /^Neutral point 70 mm/);
    assert.deepEqual(validateFolder(root), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the summary line signs the trim deflection and shows no negative zero', () => {
  const cruise = { alpha: 2, cl: 0.25, cd: 0.025, cdi: 0.005, cm: 0, elevator: -0.6, xnp: 0.06 };
  const line = summaryLine(INPUTS as AeroInputs, { sref: 0.2, cref: 0.2, bref: 1 }, cruise);
  assert.equal(
    line,
    'Neutral point 60 mm, CG 40 mm, static margin 10.0% of the mean chord; cruise 10 m/s: CL 0.250 at α 2.0°, ' +
      'elevons -0.6°, CD 0.0250, L/D 10.0.',
  );
  assert.match(
    summaryLine(INPUTS as AeroInputs, { sref: 0.2, cref: 0.2, bref: 1 }, { ...cruise, alpha: -0.01 }),
    /α 0\.0°/,
  );
});

test('the command fails with a plain message: usage, inputs, no avl, avl failing, killed, too loud or hanging, no neutral point', () => {
  const none = spawnSync('node', ['src/aero-cli.ts'], { encoding: 'utf8' });
  assert.equal(none.status, 2);
  assert.match(none.stderr, /usage/);
  const { root, version, bin } = makeFolder(output(3, false));
  try {
    const run = (path: string, extra: Record<string, string> = {}) => {
      const result = spawnSync(process.execPath, ['src/aero-cli.ts', version], {
        encoding: 'utf8',
        env: { ...process.env, PATH: path, ...extra },
      });
      assert.equal(result.status, 1);
      assert.doesNotMatch(result.stderr, /^\s+at /m, 'no stack trace');
      return result.stderr;
    };
    const withBin = `${bin}:${process.env.PATH}`;
    assert.match(run(withBin), /no neutral point/);
    assert.match(run(join(root, 'empty')), /^avl not found on PATH; install AVL 3\.40 or later$/m);
    fakeAvl(root, 'echo "line one" >&2\necho "Error reading toy.avl" >&2\nexit 3');
    assert.match(run(withBin), /^avl exited with status 3: line one\nError reading toy\.avl$/m);
    fakeAvl(root, 'kill -9 $$');
    assert.match(run(withBin), /^avl stopped: SIGKILL$/m);
    fakeAvl(root, 'head -c 17000000 /dev/zero');
    assert.match(run(withBin), /^avl stopped: spawnSync avl ENOBUFS$/m);
    fakeAvl(root, 'exec sleep 5');
    assert.match(run(withBin, { AVL_TIMEOUT_MS: '300' }), /^avl stopped \(SIGTERM\) after 300 ms$/m);
    write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', JSON.stringify({ ...INPUTS, cd0: 0 }));
    assert.match(run(withBin), /^aero\/inputs\.json: cd0: must be a number above 0$/m);
    write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', '{');
    assert.match(run(withBin), /^aero\/inputs\.json: not valid JSON$/m);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the aero/ hash ignores CRLF line ends, covers subfolders and refuses symlinks', () => {
  const { root, version } = makeFolder();
  try {
    const aero = join(version, 'aero');
    write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', JSON.stringify(INPUTS, null, 2) + '\n');
    const lf = aeroInputsHash(aero);
    write(root, 'blueprints/toy-glider/v1.0/aero/toy.avl', MODEL.replace(/\n/g, '\r\n'));
    write(
      root,
      'blueprints/toy-glider/v1.0/aero/inputs.json',
      (JSON.stringify(INPUTS, null, 2) + '\n').replace(/\n/g, '\r\n'),
    );
    assert.equal(aeroInputsHash(aero), lf);
    write(root, 'blueprints/toy-glider/v1.0/aero/foils/wing.dat', 'Wing\n1.0 0.0\n');
    const withSub = aeroInputsHash(aero);
    assert.notEqual(withSub, lf);
    write(root, 'blueprints/toy-glider/v1.0/aero/foils/wing.dat', 'Wing\r\n1.0 0.0\r\n');
    assert.equal(aeroInputsHash(aero), withSub);
    write(root, 'blueprints/toy-glider/v1.0/aero/foils/wing.dat', 'Wing\n1.0 0.1\n');
    assert.notEqual(aeroInputsHash(aero), withSub);
    symlinkSync(join(root, 'bin/avl'), join(aero, 'foils/link.dat'));
    assert.throws(
      () => aeroInputsHash(aero),
      /^Error: aero\/foils\/link\.dat: not a regular file \(symlinks are refused\)$/,
    );
    assert.deepEqual(checkAero(version, 'v'), [
      'v/notes/aero-results.md: file is missing (run node src/aero-cli.ts)',
      'v/aero/foils/link.dat: not a regular file (symlinks are refused)',
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('aero/ needs a valid inputs.json naming a model that is there', () => {
  const { root, version } = makeFolder();
  try {
    write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', JSON.stringify({ ...INPUTS, massKg: 0 }));
    assert.equal(checkAero(version, 'v')[0], 'v/aero/inputs.json: massKg: must be a number above 0');
    write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', JSON.stringify({ ...INPUTS, model: 'other.avl' }));
    assert.match(checkAero(version, 'v')[0], /^v\/aero\/inputs\.json: model: "other\.avl" is not in aero\/$/);
    write(root, 'blueprints/toy-glider/v1.0/aero/inputs.json', '{');
    assert.deepEqual(checkAero(version, 'v'), ['v/aero/inputs.json: not valid JSON']);
    rmSync(join(version, 'aero/inputs.json'));
    assert.equal(checkAero(version, 'v')[0], 'v/aero/inputs.json: file is missing');
    assert.deepEqual(checkAero(join(root, 'blueprints/toy-glider'), 'none'), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
