import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';

/**
 * The Astryx `neutral` theme with this project's tokens on top, so an Astryx component and a
 * Tailwind-styled block read as one surface: the same colours, type, radii and light/dark switch.
 * Every value is a var() of a token in tokens.css or globals.css, never a raw colour.
 * Build: `npm run theme:build` writes giftcode.{js,css,d.ts}; never edit those by hand.
 */
export const giftcodeTheme = defineTheme({
  extends: neutralTheme,
  name: 'giftcode',
  tokens: {
    '--font-family-body': 'var(--font-inter, ui-sans-serif), ui-sans-serif, system-ui, sans-serif',
    '--font-family-heading': 'var(--font-inter, ui-sans-serif), ui-sans-serif, system-ui, sans-serif',
    '--font-family-code': 'var(--font-mono-src, ui-monospace), ui-monospace, SFMono-Regular, Menlo, monospace',
    '--color-accent': 'var(--brand)',
    '--color-on-accent': 'var(--on-brand)',
    '--color-background-body': 'var(--canvas)',
    '--color-background-surface': 'var(--surface)',
    '--color-text-primary': 'var(--fg)',
    '--radius-element': '0.5rem',
    '--radius-container': '0.75rem',
    '--radius-page': '1.25rem',
  },
  components: {
    toast: {
      base: {
        backgroundColor: 'var(--surface)',
        color: 'var(--fg)',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--border)',
      },
      'type:error': { borderColor: 'var(--danger)' },
    },
  },
});
