import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Fonts for the social cards (next/og), server side only.
 * The image build downloads Inter into og-fonts/ (scripts/og-fonts.mjs), because the web container
 * has no route to the internet. In development the files are usually missing and Google Fonts is
 * asked instead. Anything that fails leaves next/og's built-in font, never a broken card.
 */

export interface OgFont { name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: 'normal' }

const WEIGHTS = [400, 700, 800] as const;
type Weight = (typeof WEIGHTS)[number];
const fonts = new Map<Weight, Promise<ArrayBuffer | null>>();

async function fromDisk(weight: Weight): Promise<ArrayBuffer | null> {
  try {
    const buf = await readFile(path.join(process.cwd(), 'og-fonts', `Inter-${weight}.ttf`));
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  } catch { return null; }
}

/** Asked without a browser user agent, Google's stylesheet points at .ttf, which next/og can read (it cannot read woff2). */
async function fromGoogle(weight: Weight): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@${weight}`, { signal: AbortSignal.timeout(2000) })).text();
    const url = css.match(/src: url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    const r = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return r.ok ? await r.arrayBuffer() : null;
  } catch { return null; }
}

/** Kept in memory for the life of the process; a failure is not kept, so the next card tries again. */
function inter(weight: Weight): Promise<ArrayBuffer | null> {
  let font = fonts.get(weight);
  if (!font) {
    font = fromDisk(weight).then((data) => data ?? fromGoogle(weight));
    fonts.set(weight, font);
    void font.then((data) => { if (!data) fonts.delete(weight); });
  }
  return font;
}

/** The Inter weights a card uses; whatever could not be loaded is left out. */
export async function interFonts(): Promise<OgFont[]> {
  const data = await Promise.all(WEIGHTS.map(inter));
  return WEIGHTS.flatMap((weight, i) => (data[i] ? [{ name: 'Inter', data: data[i], weight, style: 'normal' as const }] : []));
}
