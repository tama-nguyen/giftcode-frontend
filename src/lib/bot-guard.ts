/**
 * Keeps generic scripts and SEO/AI scrapers off the public pages and slows down bulk copying. A user agent is trivial
 * to fake and the counters live in this process only: the real protection is the CDN/WAF in front (docs/plans/13).
 */

/** SEO tools, AI crawlers and AI agents that fetch pages for a chat. robots.ts asks the same ones to stay away. */
export const SCRAPER_AGENTS = [
  // SEO and data resale
  'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'PetalBot', 'DataForSeoBot', 'BLEXBot', 'serpstatbot', 'SeekportBot',
  'Barkrowler', 'ZoominfoBot', 'ImagesiftBot', 'Diffbot', 'omgili',
  // AI training and AI search
  'Bytespider', 'GPTBot', 'OAI-SearchBot', 'CCBot', 'ClaudeBot', 'Claude-SearchBot', 'Claude-Web', 'anthropic-ai', 'PerplexityBot',
  'Amazonbot', 'cohere-ai', 'cohere-training-data-crawler', 'meta-externalagent', 'meta-externalfetcher', 'AI2Bot', 'YouBot',
  'Timpibot', 'PanguBot', 'DuckAssistBot',
  // agents acting for one user
  'ChatGPT-User', 'Claude-User', 'Perplexity-User', 'MistralAI-User', 'FirecrawlAgent',
];

/** Names that exist only in robots.txt: the crawler keeps its normal user agent, so there is nothing to refuse by. */
export const ROBOTS_ONLY_AGENTS = ['Google-Extended', 'Applebot-Extended'];

const HTTP_CLIENTS = [
  'curl', 'wget', 'python-requests', 'python-urllib', 'httpx', 'aiohttp', 'scrapy', 'Go-http-client', 'node-fetch', 'undici',
  'axios', 'okhttp', 'Java/', 'Apache-HttpClient', 'GuzzleHttp', 'libwww-perl', 'PostmanRuntime', 'HeadlessChrome', 'PhantomJS',
  'Playwright', 'Puppeteer',
];

/** Search engines and link previews: never refused by name, whatever else the user agent says. */
const WELCOME = ['Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot', 'facebookexternalhit', 'Twitterbot', 'Discordbot', 'Zalo'];

const BLOCKED = [...HTTP_CLIENTS, ...SCRAPER_AGENTS].map((name) => name.toLowerCase());

/** Crawlers whose owners publish their addresses, so a claim to be one can be checked (lib/crawler-ranges). */
export type VerifiedCrawler = 'google' | 'bing';
const CLAIMS: [string, VerifiedCrawler][] = [['googlebot', 'google'], ['bingbot', 'bing']];

/** The crawler a user agent says it is, when that is one whose addresses can be checked. */
export function claimedCrawler(userAgent: string): VerifiedCrawler | null {
  const ua = userAgent.toLowerCase();
  return CLAIMS.find(([name]) => ua.includes(name))?.[1] ?? null;
}

/** Whether an address belongs to the crawler: 'unknown' when its published list is not at hand. */
export type CrawlerVerdict = 'genuine' | 'fake' | 'unknown';
export type CrawlerCheck = (crawler: VerifiedCrawler, ip: string) => CrawlerVerdict;

export function isBlockedAgent(userAgent: string): boolean {
  const ua = userAgent.trim().toLowerCase();
  if (WELCOME.some((name) => ua.includes(name.toLowerCase()))) return false;
  return !ua || BLOCKED.some((name) => ua.includes(name));
}

/**
 * Requests per minute for one address. "data" is the router's own fetches, which hovering over links multiplies.
 * "file" is what the server builds in bulk (share images, feed). "crawl" is the sitemap alone: a crawler fetching
 * share images by the dozen must never get the sitemap refused with them (plan 19, 5.2).
 */
export const LIMITS = { page: 120, data: 600, search: 20, searchData: 60, file: 30, crawl: 60, write: 60, admin: 300, crawler: 600 };
type Bucket = keyof typeof LIMITS;

const WINDOW_MS = 60_000;

export class SlidingWindow {
  private readonly hits = new Map<string, number[]>();

  constructor(private readonly maxKeys = 10_000) {}

  /** 0 when the hit is accepted, else the seconds until the next one would be. Refused hits are not recorded. */
  take(key: string, limit: number, now: number): number {
    const recent = (this.hits.get(key) ?? []).filter((at) => at > now - WINDOW_MS);
    // re-inserting keeps the map ordered by last use, so the cap drops the quietest address
    this.hits.delete(key);
    this.hits.set(key, recent);
    if (this.hits.size > this.maxKeys) this.hits.delete(this.hits.keys().next().value!);
    if (recent.length >= limit) return Math.max(1, Math.ceil((recent[0]! + WINDOW_MS - now) / 1000));
    recent.push(now);
    return 0;
  }
}

/** On unless switched off in production, off unless switched on elsewhere (local curl and tests keep working). */
export function guardEnabled(env: Record<string, string | undefined>): boolean {
  if (env.BOT_GUARD === 'on') return true;
  if (env.BOT_GUARD === 'off') return false;
  return env.NODE_ENV === 'production';
}

/**
 * As the API reads it: only behind a trusted proxy, and then the last X-Forwarded-For entry. Without one there is no
 * address worth counting, and one shared bucket would throttle every visitor at once.
 */
export function clientIp(headers: Headers, trustProxy: boolean): string | null {
  if (!trustProxy) return null;
  return headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || null;
}

/** One IPv6 customer owns a whole /64 and can use a new address for every request, so those count as one. */
export function networkOf(ip: string): string {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [head = '', tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const gap = tail === undefined ? 0 : Math.max(0, 8 - left.length - right.length);
  return [...left, ...Array<string>(gap).fill('0'), ...right].slice(0, 4).map((part) => part.replace(/^0+(?=.)/, '')).join(':');
}

export type Refusal = { status: 403 } | { status: 429; retryAfter: number };

const FILES = /^\/(og\/|og\.png$|[^/]+\/latest\/feed\.xml$)/;

/** A path that is not a page: it has its own limit and never gets the locale redirect. */
export function assetBucket(pathname: string): 'file' | 'crawl' | 'write' | 'admin' | null {
  if (pathname === '/sitemap.xml') return 'crawl';
  if (FILES.test(pathname)) return 'file';
  if (pathname.startsWith('/v1/')) return 'write';
  return pathname.startsWith('/admin-api/') ? 'admin' : null;
}

/** The limits a request counts against. A search is any page with `q`: each new text is a query the cache cannot answer. */
function bucketsFor(headers: Headers, url: URL): Bucket[] {
  const asset = assetBucket(url.pathname);
  if (asset) return [asset];
  // browsers send "empty" for fetch() and "document" for a navigation
  const isData = headers.get('sec-fetch-dest') === 'empty';
  const isSearch = url.searchParams.has('q') || /^\/[^/]+\/search(\/|$)/.test(url.pathname);
  if (!isSearch) return [isData ? 'data' : 'page'];
  return isData ? ['data', 'searchData'] : ['page', 'search'];
}

/**
 * The server itself: the deploy warms every sitemap page from the host (backend deploy.sh) and would hit the
 * page limit. Through the docker port it arrives from the bridge gateway (172.16/12), not 127.0.0.1. Visitors
 * cannot claim these: OpenLiteSpeed appends their real address and Caddy reads X-Forwarded-For from the right.
 */
const isInternal = (ip: string) =>
  ip === '::1' || ip === '::ffff:127.0.0.1' || /^(127|10)\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip) || ip.startsWith('192.168.');

export function checkRequest(
  headers: Headers, url: URL, ip: string | null, window: SlidingWindow, now: number, verify: CrawlerCheck = () => 'unknown',
): Refusal | null {
  const ua = headers.get('user-agent') ?? '';
  if (isBlockedAgent(ua)) return { status: 403 };
  if (!ip || isInternal(ip)) return null;
  // "Googlebot" in a user agent is free to write: a claim from an address Google does not use is refused, and only a
  // checked one gets the crawler's own, higher limit (plan 19, 5.3); an unchecked claim counts like any visitor
  const crawler = claimedCrawler(ua);
  const verdict = crawler ? verify(crawler, ip) : 'unknown';
  if (verdict === 'fake') return { status: 403 };
  const network = networkOf(ip);
  for (const bucket of verdict === 'genuine' ? (['crawler'] as const) : bucketsFor(headers, url)) {
    const retryAfter = window.take(`${bucket}:${network}`, LIMITS[bucket], now);
    if (retryAfter) return { status: 429, retryAfter };
  }
  return null;
}
