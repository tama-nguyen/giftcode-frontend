// Downloads Inter (SIL Open Font License) as TrueType into og-fonts/ for the social cards
// (src/lib/og.ts). Run in the image build, which can reach the internet; the running web container cannot.
// A failure is reported but does not fail the build: the cards then use next/og's built-in font.
import { mkdir, writeFile } from 'node:fs/promises';

const dir = new URL('../og-fonts/', import.meta.url);
await mkdir(dir, { recursive: true });
for (const weight of [400, 700, 800]) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@${weight}`)).text();
    const url = css.match(/src: url\((https:[^)]+\.ttf)\)/)?.[1];
    if (!url) throw new Error('no .ttf in the stylesheet');
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await writeFile(new URL(`Inter-${weight}.ttf`, dir), Buffer.from(await res.arrayBuffer()));
    console.log(`og-fonts: Inter ${weight} saved`);
  } catch (e) {
    console.log(`og-fonts: Inter ${weight} skipped (${e instanceof Error ? e.message : e})`);
  }
}
