# syntax=docker/dockerfile:1
# Build context: this folder. NEXT_PUBLIC_* values, API_URL (rewrites) and PUBLIC_WEB_URL are fixed at build time:
#   docker build -t giftcode-frontend --build-arg PUBLIC_WEB_URL=https://example.com .
# Three stages: deps (reused while the lock file does not change), build, and a runtime that holds only
# the standalone server and its static files.
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG API_URL=http://api:4000
ARG PUBLIC_WEB_URL=http://localhost:3000
ARG NEXT_PUBLIC_SITE_NAME="GiftCode Hub"
ARG NEXT_PUBLIC_GA_ID=
ARG NEXT_PUBLIC_ADSENSE_CLIENT=
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY=
ARG NEXT_PUBLIC_CONTACT_EMAIL=
ARG NEXT_PUBLIC_OPERATOR_NAME=
# the two secrets are only needed to pass the build; the real ones are read at run time and this stage is discarded
RUN NEXT_OUTPUT=standalone NEXT_TELEMETRY_DISABLED=1 \
    INTERNAL_API_TOKEN=build-only-token-000000000000000000 \
    REVALIDATE_SECRET=build-only-secret-00000000000000000 \
    npm run build
# fonts for the social cards and the crawlers' published addresses; the running container has no internet
# (src/lib/og.ts, src/lib/crawler-ranges.ts)
RUN node scripts/og-fonts.mjs && node scripts/crawler-ranges.mjs

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
RUN useradd --uid 10001 --create-home app
WORKDIR /app
COPY --from=build --chown=app /app/.next/standalone ./
COPY --from=build --chown=app /app/.next/static ./.next/static
# public/ holds files served at the site root as they are (search console verification)
COPY --from=build --chown=app /app/public ./public
COPY --from=build --chown=app /app/og-fonts ./og-fonts
COPY --from=build --chown=app /app/crawler-ranges.json ./crawler-ranges.json
USER app
EXPOSE 3000
CMD ["node", "server.js"]
