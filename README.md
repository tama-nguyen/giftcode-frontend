# GiftCode Hub web (frontend)

The public gift-code site (vi / en) and the admin panel, in one Next.js 16 App Router app.
UI is built with the [Astryx](https://www.npmjs.com/package/@astryxdesign/core) design system plus
Tailwind CSS 4 for layout, following the conventions in `AGENTS.md`.

UI rules and page flows: `docs/FRONTEND.md`.

## Requirements

- Node.js 22.12+ and npm 11
- A running gift-code API (see the backend repo) reachable at `API_URL`

## Run

```bash
cp .env.example .env.local   # fill API_URL, INTERNAL_API_TOKEN, REVALIDATE_SECRET, PUBLIC_WEB_URL
npm ci
npm run dev                  # http://localhost:3000 (public: /vi, /en; admin: /admin)
```

Production build: `npm run build && npm run start -- -p 3000`. Container images set
`NEXT_OUTPUT=standalone` and run `node .next/standalone/server.js`. The image is built from `Dockerfile`
(`docker build -t giftcode-frontend --build-arg PUBLIC_WEB_URL=https://example.com .`); the backend repo's
`docker-compose.prod.yml` runs it behind Caddy.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run lint` | ESLint, including `local/no-hardcoded-colors` (semantic tokens only) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests (`src/**/*.spec.ts`) |
| `npm run build` | Next production build |
| `npm run e2e` | Playwright against a running stack (`E2E_BASE_URL`, `E2E_CHROME_PATH`) |
| `npm run theme:build` | Rebuilds `src/styles/giftcode.*` from `src/styles/giftcodeTheme.ts` |

## Environment

See `.env.example`. `NEXT_PUBLIC_*` values are inlined at build time; any optional value left empty
turns its feature off (no GA, no AdSense, no consent banner).

## Layout

- `src/app` routes: `[locale]/*` public pages, `admin/*` admin panel (its own root layout, noindex)
- `src/components/public` public site components
- `src/features/admin` admin screens, API client and hooks
- `src/shared/api/contracts` API types and zod schemas shared with the backend contract
- `src/ui` the few building blocks Astryx does not provide (icons re-export, page header, stat tile)
- `src/styles` `globals.css` (layers, Tailwind theme, type scale), `tokens.css` (all colours), Astryx theme
