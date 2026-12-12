// Lint config. Each extension context gets its own globals (AGENTS §5.1).
// no-unsanitized enforces Hard Rule 9 (no unsafe DOM sinks) everywhere.
//
// Legacy violations that existed when lint was introduced are listed in
// eslint-suppressions.json. ESLint fails on any *new* violation. When you fix
// suppressed ones, run `npm run lint:prune` to shrink the file. Never add to it
// by hand; fix the code instead.
import js from '@eslint/js';
import nounsanitized from 'eslint-plugin-no-unsanitized';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const legacyContentGlobals = {
  JMUrlKey: 'readonly',
  JMFieldFilter: 'readonly',
  JMVisaPhrases: 'readonly',
};

export default tseslint.config(
  {
    ignores: ['.output/', '.wxt/', 'node_modules/', 'libs/', 'docs/', 'coverage/'],
  },

  js.configs.recommended,
  nounsanitized.configs.recommended,

  {
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
    },
  },

  // TypeScript (src/ and config)
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ['src/**/*.ts'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ['wxt.config.ts'],
    languageOptions: { globals: { ...globals.node } },
  },

  // Legacy service worker and the modules it imports (bundled by WXT)
  {
    files: ['background.js', 'aiService.js', 'deterministicMatcher.js', 'lib/*.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.serviceworker, chrome: 'readonly' },
    },
  },

  // Legacy content scripts (classic scripts sharing globals, in load order)
  {
    files: ['content.js', 'directFill.js', 'lib/urlKey.js', 'lib/fieldFilter.js', 'lib/visaPhrases.js'],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, chrome: 'readonly', module: 'readonly', ...legacyContentGlobals },
    },
  },

  // Legacy extension page
  {
    files: ['profile.js'],
    languageOptions: {
      sourceType: 'script',
      globals: {
        ...globals.browser,
        chrome: 'readonly',
        pdfjsLib: 'readonly',
        mammoth: 'readonly',
        JSZip: 'readonly',
      },
    },
  },

  // Tests and tooling
  {
    files: ['tests/**/*.{js,ts}', 'vitest.config.js', 'eslint.config.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser },
    },
  },
  {
    // Tests build DOM fixtures from literal HTML and stub library APIs.
    files: ['tests/**/*.{js,ts}'],
    rules: {
      'no-unsanitized/property': 'off',
      'no-unsanitized/method': 'off',
      'no-unused-vars': ['error', { args: 'none', varsIgnorePattern: '^_' }],
    },
  },
);
