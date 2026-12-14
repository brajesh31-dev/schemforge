import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as blueprints from '../src/index.ts';

test('the entry point exports the parsers, the validator and the file writes', () => {
  assert.deepEqual(Object.keys(blueprints).sort(), [
    'parseBlueprint',
    'parseBom',
    'parsePart',
    'parseVersion',
    'purgeFile',
    'referencesTo',
    'sha256Of',
    'splitPartRef',
    'unlinkFile',
    'uploadFile',
    'validateFolder',
  ]);
});
