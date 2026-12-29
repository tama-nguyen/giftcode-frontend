import { env } from '@/lib/env';

/** Server-side only (never import from a client component): calls the internal read API with the shared token. Pages are cached by tag and revalidated by the outbox relay. */
/** Bump when an API response shape changes: Next's fetch cache survives deploys, and the version is part of the cache key. */
const CONTRACT_VERSION = '5';

export type Query = Record<string, string | number | boolean | undefined | null>;

/** Reads `/api/v1/public<path>`; empty query values are left out. 404 is `null`. */
export async function get<T>(path: string, query: Query, tags: string[], revalidate = 3600): Promise<T | null> {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  p.set('_v', CONTRACT_VERSION);
  // No build-time fallback: public pages are never prerendered (docs/plans/19), so a call here during
  // `next build` is a bug the build should report.
  const res = await fetch(`${env.apiUrl}/api/v1/public${path}?${p}`, {
    headers: { 'x-internal-token': env.internalToken, accept: 'application/json' },
    next: { tags, revalidate },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} -> ${res.status}`);
  return (await res.json()) as T;
}

/**
 * Reads a picture from `/api/v1/public<path>` as a data URL, for the social cards: the web container has
 * no route to the internet, so the API fetches remote pictures for it. Not kept in Next's data cache
 * (the card itself is cached); null when it is missing or slow.
 */
export async function getImage(path: string, ms = 3000): Promise<string | null> {
  try {
    const res = await fetch(`${env.apiUrl}/api/v1/public${path}`, {
      headers: { 'x-internal-token': env.internalToken }, cache: 'no-store', signal: AbortSignal.timeout(ms),
    });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !type.startsWith('image/')) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
  } catch { return null; }
}
