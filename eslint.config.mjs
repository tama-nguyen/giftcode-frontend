import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import astryxFirst from './eslint-rules/astryx-first.mjs';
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

/**
 * Screens still drawn with Tailwind type and surface classes, waiting for their Astryx-first rewrite
 * (docs/FRONTEND.md 2b). The rule is on for every other admin file; take a file off this list when
 * it is redone. Never add a file to it.
 */
const ASTRYX_FIRST_PENDING = [
  'src/app/admin/layout.tsx',
  'src/app/admin/login/page.tsx',
  'src/features/admin/ads/ads-page.tsx',
  'src/features/admin/ads/partner-card.tsx',
  'src/features/admin/ads/placements-card.tsx',
  'src/features/admin/auth/login-form.tsx',
  'src/features/admin/dashboard/codes-chart.tsx',
  'src/features/admin/dashboard/recent-activity.tsx',
  'src/features/admin/dashboard/review-queue.tsx',
  'src/features/admin/dashboard/series-chart.tsx',
  'src/features/admin/dashboard/source-health.tsx',
  'src/features/admin/dashboard/top-lists.tsx',
  'src/features/admin/games/edit-game-page.tsx',
  'src/features/admin/games/game-form.tsx',
  'src/features/admin/games/game-links.tsx',
  'src/features/admin/games/game-media-card.tsx',
  'src/features/admin/games/game-settings-card.tsx',
  'src/features/admin/games/game-taxonomy-card.tsx',
  'src/features/admin/games/games-table.tsx',
  'src/features/admin/import/import-page.tsx',
  'src/features/admin/import/import-results.tsx',
  'src/features/admin/shared/collection.tsx',
  'src/features/admin/shared/form-dialog.tsx',
  'src/features/admin/shell/admin-shell.tsx',
  'src/features/admin/shell/side-nav.tsx',
  'src/features/admin/shell/top-bar.tsx',
  'src/features/admin/sources/run-failures.tsx',
  'src/features/admin/sources/source-dialog.tsx',
  'src/features/admin/sources/source-games-field.tsx',
  'src/features/admin/sources/source-runs-dialog.tsx',
  'src/features/admin/sources/sources-page.tsx',
  'src/features/admin/taxonomy/term-card.tsx',
  'src/features/admin/workers/failed-jobs.tsx',
  'src/features/admin/workers/queue-table.tsx',
  'src/features/admin/workers/workers-page.tsx',
];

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
    // Astryx first: Tailwind only for layout; type, colour and surfaces come from Astryx components.
    // Admin only for now; the public screens join once their rebuild lands.
    files: ['src/features/admin/**/*.{ts,tsx}', 'src/app/admin/**/*.{ts,tsx}'],
    ignores: ASTRYX_FIRST_PENDING,
    plugins: { astryx: { rules: { 'astryx-first': astryxFirst } } },
    rules: { 'astryx/astryx-first': 'error' },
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
