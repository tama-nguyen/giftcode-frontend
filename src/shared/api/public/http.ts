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
  let res: Response;
  try {
    res = await fetch(`${env.apiUrl}/api/v1/public${path}?${p}`, {
      headers: { 'x-internal-token': env.internalToken, accept: 'application/json' },
      next: { tags, revalidate },
    });
  } catch (err) {
    // `next build` in CI/Docker has no API to talk to: render empty and let short page revalidation fill it in at runtime.
    if (process.env.NEXT_PHASE === 'phase-production-build') return null;
    throw err;
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} -> ${res.status}`);
  return (await res.json()) as T;
}
