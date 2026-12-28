import { ImageResponse } from 'next/og';
import { getSite } from '@/shared/api/public/site';

// per request rather than at build, where the site name was the built-in default; getSite is fetch-cached
export const dynamic = 'force-dynamic';

/** Social card for pages without a picture of their own. Inline styles because next/og renders its own CSS subset, not Tailwind. */
export async function GET() {
  const { siteName } = await getSite('vi');
  const tile = (color: string, pos: object, turn: number) => <div style={{ position: 'absolute', width: 260, height: 260, borderRadius: 64, background: color, transform: `rotate(${turn}deg)`, ...pos }} />;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8f3e7', color: '#0f1222', position: 'relative', overflow: 'hidden' }}>
        {tile('#fde2b1', { left: -70, top: -70 }, -8)}{tile('#cff1e2', { right: -70, top: -70 }, 8)}{tile('#fbdcea', { left: -70, bottom: -70 }, 8)}{tile('#dbe7ff', { right: -70, bottom: -70 }, -8)}
        <div style={{ display: 'flex', fontSize: 88, fontWeight: 700, letterSpacing: -3 }}>{siteName}</div>
        <div style={{ display: 'flex', marginTop: 40, padding: '20px 56px', border: '4px dashed #a5b0fc', borderRadius: 24, background: '#eef0ff', color: '#4338ca', fontSize: 44, letterSpacing: 10 }}>GIFT CODES</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
