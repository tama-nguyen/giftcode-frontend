import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import { env } from '@/lib/env';

const body = z.object({ tags: z.array(z.string().regex(/^[a-z0-9:_-]{1,100}$/i)).min(1).max(50) });

/** Called by the API's outbox relay. HMAC over `${timestamp}.${rawBody}` with a 5 minute window; anything else is rejected. */
export async function POST(req: Request) {
  const raw = await req.text();
  const ts = Number(req.headers.get('x-timestamp'));
  const sig = req.headers.get('x-signature') ?? '';
  if (!env.revalidateSecret || !Number.isFinite(ts) || Math.abs(Date.now() - ts) > 5 * 60_000) return new Response('unauthorized', { status: 401 });
  const expected = Buffer.from(createHmac('sha256', env.revalidateSecret).update(`${ts}.${raw}`).digest('hex'));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return new Response('unauthorized', { status: 401 });
  let parsed;
  try { parsed = body.parse(JSON.parse(raw)); } catch { return new Response('bad request', { status: 400 }); }
  // Expire at once. With 'max' the old page is served while Next refetches, and a 404 (a game taken down)
  // is never stored, so the removed page would stay online.
  for (const tag of parsed.tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: parsed.tags });
}
