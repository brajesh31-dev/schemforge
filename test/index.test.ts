import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as blueprints from '../src/index.ts';

test('the entry point exports the parsers, the validator and the file writes', () => {
  assert.deepEqual(Object.keys(blueprints).sort(), [
    'copyFiles',
    'extOf',
    'parseAeroInputs',
    'parseBlueprint',
    'parseBom',
    'parseLayout',
    'parseMachine',
    'parsePart',
    'parseTool',
    'parseVersion',
    'parseWiring',
    'parseWorkflow',
    'purgeFile',
    'referencesTo',
    'reviseModel',
    'runModelScript',
    'sha256Of',
    'splitPartRef',
    'unlinkFile',
    'uploadFile',
    'uploadModel',
    'validateFolder',
  ]);
});
