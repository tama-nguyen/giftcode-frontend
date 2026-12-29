import { ImageResponse } from 'next/og';
import { env } from '@/lib/env';
import { interFonts } from '@/lib/og';
import { getGameIcon, getHome } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';

// per request rather than at build, where the site name was the built-in default; the response is cached for an hour instead
export const dynamic = 'force-dynamic';

const INK = '#0b0e1a';
const BRAND = '#6366f1';
const TILE = 132;

/**
 * Social card for pages without a picture of their own: headline and a sample code on the left,
 * the icons of the games that are trending now on the right. English only, because the card is
 * shared for both locales and Vietnamese diacritics would need another font file.
 * Inline styles because next/og renders its own CSS subset, not Tailwind.
 */
export async function GET() {
  const [{ siteName }, home, fonts] = await Promise.all([getSite('en'), getHome('en'), interFonts()]);
  const games = (home?.trending ?? []).concat(home?.popular ?? []).filter((g, i, all) => all.findIndex((x) => x.slug === g.slug) === i);
  const icons = (await Promise.all(games.filter((g) => g.iconUrl).slice(0, 16).map((g) => getGameIcon(g.slug)))).filter((x): x is string => !!x).slice(0, 12);
  const host = new URL(env.siteUrl).host;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: INK, color: '#fff', position: 'relative', overflow: 'hidden', fontFamily: 'Inter' }}>
        <div style={{ position: 'absolute', left: -200, top: -260, width: 760, height: 760, borderRadius: 760, display: 'flex', background: 'radial-gradient(circle, rgba(99,102,241,0.45) 0%, rgba(99,102,241,0) 70%)' }} />
        <div style={{ position: 'absolute', right: -120, bottom: -300, width: 720, height: 720, borderRadius: 720, display: 'flex', background: 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0) 70%)' }} />

        <div style={{ position: 'absolute', left: 760, top: -40, display: 'flex', flexWrap: 'wrap', gap: 22, width: 4 * TILE + 3 * 22, transform: 'rotate(-10deg)' }}>
          {Array.from({ length: 16 }, (_, i) => {
            const src = icons.length ? icons[i % icons.length] : null;
            const fade = 1 - Math.floor(i / 4) * 0.12;
            return src
              // eslint-disable-next-line @next/next/no-img-element
              ? <img key={i} src={src} width={TILE} height={TILE} alt="" style={{ borderRadius: 32, opacity: fade, boxShadow: '0 18px 40px rgba(0,0,0,0.5)' }} />
              : <div key={i} style={{ width: TILE, height: TILE, borderRadius: 32, display: 'flex', background: 'rgba(255,255,255,0.08)', opacity: fade }} />;
          })}
        </div>
        <div style={{ position: 'absolute', left: 640, top: 0, width: 260, height: '100%', display: 'flex', background: 'linear-gradient(90deg, rgba(11,14,26,0) 0%, rgba(11,14,26,0.95) 30%, rgba(11,14,26,0) 100%)' }} />

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 0 60px 72px', width: 720, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800 }}>{siteName.charAt(0)}</div>
            <div style={{ display: 'flex', fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>{siteName}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', flexDirection: 'column', fontSize: 60, fontWeight: 800, lineHeight: 1.06, letterSpacing: -2 }}>
              <span>Free gift codes</span>
              <span style={{ color: '#a5b4fc' }}>for the games you play</span>
            </div>
            <div style={{ display: 'flex', fontSize: 26, color: 'rgba(255,255,255,0.68)', marginTop: 22 }}>Checked every day. Copy in one tap.</div>

            <div style={{ display: 'flex', alignItems: 'center', marginTop: 40, padding: '14px 14px 14px 26px', borderRadius: 20, border: '2px dashed rgba(165,180,252,0.6)', background: 'rgba(255,255,255,0.06)', width: 520 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', borderRadius: 999, background: 'rgba(16,185,129,0.18)', color: '#6ee7b7', fontSize: 20, fontWeight: 700 }}>
                <div style={{ width: 10, height: 10, borderRadius: 10, background: '#34d399', display: 'flex' }} />LIVE
              </div>
              <div style={{ display: 'flex', flex: 1, fontSize: 30, fontWeight: 700, letterSpacing: 3, marginLeft: 20 }}>GIFT2026</div>
              <div style={{ display: 'flex', padding: '12px 26px', borderRadius: 12, background: '#fff', color: INK, fontSize: 22, fontWeight: 700 }}>Copy</div>
            </div>
          </div>

          <div style={{ display: 'flex', fontSize: 22, color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: 1 }}>{host}</div>
        </div>

      </div>
    ),
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined, headers: { 'cache-control': 'public, max-age=3600, s-maxage=3600' } },
  );
}
