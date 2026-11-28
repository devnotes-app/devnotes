import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: [
    'node_modules/', 'dist/', 'data/', 'test-results/', 'playwright-report/',
    '.sandcastle/worktrees/', '.sandcastle/logs/',
  ] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['factory/**/*.mjs', 'sales/**/*.mjs'],
    languageOptions: {
      globals: {
        process: 'readonly', console: 'readonly', fetch: 'readonly',
        URLSearchParams: 'readonly', Buffer: 'readonly',
      },
    },
  },
);
