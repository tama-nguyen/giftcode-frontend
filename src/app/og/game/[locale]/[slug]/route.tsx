import { ImageResponse } from 'next/og';
import { accentFor } from '@/lib/accent';
import { getGame, getGameIcon } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { isLocale } from '@/lib/i18n';
import { interFonts } from '@/lib/og';

export const revalidate = 3600;

/**
 * Social card of one game page: icon, name, live-code count, in the game's accent colour.
 * Text avoids Vietnamese diacritics because next/og's built-in font only covers basic Latin.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return new Response('Not found', { status: 404 });
  const [g, { siteName }] = await Promise.all([getGame(slug, locale), getSite(locale)]);
  if (!g) return new Response('Not found', { status: 404 });
  const accent = accentFor(g.slug, g.accentColor);
  const [icon, fonts] = await Promise.all([g.iconUrl ? getGameIcon(g.slug) : null, interFonts()]);
  const live = g.codes.live.length;
  const count = locale === 'vi' ? `${live} giftcode` : `${live} live code${live === 1 ? '' : 's'}`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0f1222', color: '#fff', position: 'relative', overflow: 'hidden', fontFamily: 'Inter' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', background: `linear-gradient(135deg, ${accent} 0%, #0f1222 72%)` }} />
        <div style={{ position: 'absolute', right: -120, bottom: -160, width: 560, height: 560, borderRadius: 140, display: 'flex', background: accent, opacity: 0.35, transform: 'rotate(18deg)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 56, padding: '0 88px', position: 'relative' }}>
          {icon
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={icon} width={280} height={280} style={{ borderRadius: 64, boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }} alt="" />
            : <div style={{ width: 280, height: 280, borderRadius: 64, background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 800 }}>{g.name.charAt(0).toUpperCase()}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 680 }}>
            <div style={{ display: 'flex', fontSize: 28, letterSpacing: 6, opacity: 0.75 }}>GIFT CODES</div>
            <div style={{ display: 'flex', fontSize: g.name.length > 24 ? 64 : 80, fontWeight: 800, lineHeight: 1.05, marginTop: 12 }}>{g.name}</div>
            <div style={{ display: 'flex', marginTop: 36 }}>
              <div style={{ display: 'flex', padding: '14px 30px', borderRadius: 999, background: '#fff', color: '#0f1222', fontSize: 34, fontWeight: 700 }}>{count}</div>
            </div>
            <div style={{ display: 'flex', fontSize: 28, marginTop: 30, opacity: 0.7 }}>{siteName}</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: fonts.length ? fonts : undefined, headers: { 'cache-control': 'public, max-age=3600, s-maxage=3600' } },
  );
}
