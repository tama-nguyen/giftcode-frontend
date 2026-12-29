import { readFileSync } from 'node:fs';
import path from 'node:path';
import { type Cidr, inRanges, parseCidr } from './ip-ranges';
import type { CrawlerVerdict, VerifiedCrawler } from './bot-guard';

/**
 * The address ranges Google and Bing publish for their crawlers, saved by the image build
 * (scripts/crawler-ranges.mjs) because the web container has no route to the internet.
 * Read once per process. Without the file a claim is neither refused nor trusted with the crawler's higher
 * limit: a missing list must never turn the real Googlebot away.
 */
let ranges: Partial<Record<VerifiedCrawler, Cidr[]>> | null | undefined;

function load(): Partial<Record<VerifiedCrawler, Cidr[]>> | null {
  if (ranges !== undefined) return ranges;
  try {
    const raw = JSON.parse(readFileSync(path.join(process.cwd(), 'crawler-ranges.json'), 'utf8')) as Record<string, string[]>;
    const out: Partial<Record<VerifiedCrawler, Cidr[]>> = {};
    for (const crawler of ['google', 'bing'] as const) {
      const list = (raw[crawler] ?? []).map(parseCidr).filter((c): c is Cidr => c !== null);
      if (list.length) out[crawler] = list;
    }
    ranges = out;
  } catch {
    ranges = null;
  }
  return ranges;
}

export function verifyCrawler(crawler: VerifiedCrawler, ip: string): CrawlerVerdict {
  const list = load()?.[crawler];
  if (!list) return 'unknown';
  return inRanges(ip, list) ? 'genuine' : 'fake';
}
