// Saves the address ranges Google and Bing publish for their crawlers into crawler-ranges.json, which the
// bot guard reads to refuse scrapers that only claim to be Googlebot or Bingbot (src/lib/crawler-ranges.ts).
// Run in the image build, which can reach the internet; the running web container cannot.
// A list that fails to download is left out, and the guard then believes that crawler's claims as before.
import { writeFile } from 'node:fs/promises';

const SOURCES = {
  google: [
    'https://developers.google.com/static/search/apis/ipranges/googlebot.json',
    'https://developers.google.com/static/search/apis/ipranges/special-crawlers.json',
    'https://developers.google.com/static/search/apis/ipranges/user-triggered-fetchers-google.json',
  ],
  bing: ['https://www.bing.com/toolbox/bingbot.json'],
};

const out = {};
for (const [crawler, urls] of Object.entries(SOURCES)) {
  try {
    const prefixes = [];
    for (const url of urls) {
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
      const body = await res.json();
      for (const p of body.prefixes ?? []) prefixes.push(p.ipv4Prefix ?? p.ipv6Prefix);
    }
    const list = prefixes.filter((p) => typeof p === 'string');
    if (!list.length) throw new Error('no prefixes');
    out[crawler] = list;
    console.log(`crawler-ranges: ${crawler} ${list.length} ranges`);
  } catch (e) {
    console.log(`crawler-ranges: ${crawler} skipped (${e instanceof Error ? e.message : e})`);
  }
}
await writeFile(new URL('../crawler-ranges.json', import.meta.url), JSON.stringify(out));
