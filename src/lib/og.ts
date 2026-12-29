/**
 * Helpers for the social cards (next/og). Server side only.
 * Remote images and fonts are fetched with a short timeout and inlined, so a slow source only
 * loses the picture or falls back to next/og's built-in font, never the card itself.
 */

/** A remote https image as a data URL, or null when it is missing, slow or not an image. */
export async function inlineImage(src: string | null | undefined, ms = 2000): Promise<string | null> {
  if (!src?.startsWith('https://')) return null;
  try {
    const r = await fetch(src, { signal: AbortSignal.timeout(ms) });
    const type = r.headers.get('content-type') ?? '';
    if (!r.ok || !/^image\/(png|jpe?g|webp|gif)/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch { return null; }
}

export interface OgFont { name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: 'normal' }

const fonts = new Map<number, Promise<ArrayBuffer | null>>();

/**
 * Inter at one weight, as TrueType from Google Fonts (asked without a browser user agent, the
 * stylesheet points at .ttf, which next/og can read; it cannot read woff2). Kept in memory for
 * the life of the process; a failure is not kept, so the next card tries again.
 */
function inter(weight: 400 | 700 | 800): Promise<ArrayBuffer | null> {
  let font = fonts.get(weight);
  if (!font) {
    font = (async () => {
      try {
        const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@${weight}`, { signal: AbortSignal.timeout(2000) })).text();
        const url = css.match(/src: url\((https:[^)]+\.ttf)\)/)?.[1];
        if (!url) return null;
        const r = await fetch(url, { signal: AbortSignal.timeout(2000) });
        return r.ok ? await r.arrayBuffer() : null;
      } catch { return null; }
    })();
    fonts.set(weight, font);
    void font.then((data) => { if (!data) fonts.delete(weight); });
  }
  return font;
}

/** The Inter weights a card uses; whatever could not be fetched is left out. */
export async function interFonts(): Promise<OgFont[]> {
  const weights = [400, 700, 800] as const;
  const data = await Promise.all(weights.map(inter));
  return weights.flatMap((weight, i) => (data[i] ? [{ name: 'Inter', data: data[i], weight, style: 'normal' as const }] : []));
}
