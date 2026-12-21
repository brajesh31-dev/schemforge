// From the harness default (core/eslint.config.mjs), with TypeScript rules for src/ and test/.
// Formatting is Prettier's job; these rules look for mistakes.
import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

// Copied harness tools stay byte-identical to the template, which lints them itself; the project's own tools are linted.
const copied = Object.keys(JSON.parse(readFileSync(new URL('./.harness.json', import.meta.url), 'utf8')).copied);

export default tseslint.config(
  // `.harness/` is where CI checks the template out.
  { ignores: ['node_modules/**', 'dist/**', 'coverage/**', '.harness/**', ...copied] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
      'no-empty': ['error', { allowEmptyCatch: true }],
      // Input validation matches control characters on purpose.
      'no-control-regex': 'off',
      // Fixed error texts are deliberate where a cause could carry private or untrusted text.
      'preserve-caught-error': 'off',
      // TypeScript resolves names; `no-undef` only misreports Node globals in .mjs files.
      'no-undef': 'off',
    },
  },
);
