import { env } from '@/lib/env';

export const dynamic = 'force-static';

/** Authorised sellers file. f08c47fec0942fa0 is Google's certification authority id, the same for every AdSense publisher. */
export function GET() {
  const publisher = /^ca-(pub-\d{16})$/.exec(env.adsenseClient)?.[1];
  if (!publisher) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  return new Response(`google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
