import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import noHardcodedColors from './eslint-rules/no-hardcoded-colors.mjs';

const GLOBALS_CSS = readFileSync(new URL('./src/styles/globals.css', import.meta.url), 'utf8');
/** Colour token names from the @theme block in globals.css: `--color-surface-hover: var(...)` -> `surface-hover`. */
const COLOR_TOKENS = [...GLOBALS_CSS.matchAll(/--color-([a-z0-9-]+):\s*var\(/g)].map((m) => m[1]);
/** Motion, layering and font tokens by family: `--z-dialog: 50;` -> z: dialog. */
const DESIGN_TOKENS = Object.fromEntries(
  ['z', 'duration', 'ease', 'animate', 'font'].map((family) => [
    family,
    [...GLOBALS_CSS.matchAll(new RegExp(`^\\s*--${family}-([a-z0-9-]+):|^@utility ${family}-([a-z0-9-]+)`, 'gm'))].map((m) => m[1] ?? m[2]),
  ]),
);

export default tseslint.config(
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      'next-env.d.ts',
      'src/styles/giftcode.js',
      'src/styles/giftcode.d.ts',
      'src/styles/giftcode.variants.d.ts',
      'src/styles/giftcode.css.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks, '@next/next': nextPlugin, local: { rules: { 'no-hardcoded-colors': noHardcodedColors } } },
    rules: {
      ...reactHooks.configs['recommended-latest'].rules,
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'lucide-react', message: 'Import icons from @/ui/icons/lucide (a client module Server Components can hand to Astryx).' }],
          patterns: [{ group: ['@/components/ui/*'], message: 'Use Astryx components (@astryxdesign/core/*) or @/ui.' }],
        },
      ],
      'local/no-hardcoded-colors': ['error', { tokens: COLOR_TOKENS, designTokens: DESIGN_TOKENS }],
    },
  },
  {
    files: ['src/ui/icons/lucide.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // Social cards are drawn by next/og (satori) outside the page CSS, so they need literal colours.
    files: ['src/app/og.png/**', 'src/app/og/**'],
    rules: { 'local/no-hardcoded-colors': 'off' },
  },
);
