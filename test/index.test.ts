import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as blueprints from '../src/index.ts';

test('the entry point exports the parsers and the validator', () => {
  assert.deepEqual(Object.keys(blueprints).sort(), [
    'parseBlueprint',
    'parseBom',
    'parseMachine',
    'parsePart',
    'parseTool',
    'parseVersion',
    'parseWorkflow',
    'sha256Of',
    'splitPartRef',
    'validateFolder',
  ]);
});
