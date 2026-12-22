import { env } from '@/lib/env';

/** Server-side only (never import from a client component): calls the internal read API with the shared token. Pages are cached by tag and revalidated by the outbox relay. */
/** Bump when an API response shape changes: Next's fetch cache survives deploys, and the version is part of the cache key. */
const CONTRACT_VERSION = '4';

export async function get<T>(path: string, tags: string[], revalidate = 3600): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(`${env.apiUrl}/v1/public${path}${path.includes('?') ? '&' : '?'}_v=${CONTRACT_VERSION}`, {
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

