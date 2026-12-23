/**
 * Keeps generic scripts and SEO/AI scrapers off the public pages and slows down bulk copying. A user agent is trivial
 * to fake and the counters live in this process only: the real protection is the CDN/WAF in front (docs/plans/13).
 */

/** SEO and AI scrapers. robots.ts asks the same ones to stay away. */
export const SCRAPER_AGENTS = [
  'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'PetalBot', 'DataForSeoBot', 'Bytespider',
  'GPTBot', 'CCBot', 'ClaudeBot', 'PerplexityBot', 'Amazonbot', 'anthropic-ai', 'cohere-ai',
];

const HTTP_CLIENTS = [
  'curl', 'wget', 'python-requests', 'python-urllib', 'httpx', 'aiohttp', 'scrapy', 'Go-http-client', 'node-fetch',
  'axios', 'okhttp', 'Java/', 'libwww-perl', 'HeadlessChrome', 'PhantomJS',
];

/** Search engines and link previews: never refused by name, whatever else the user agent says. */
const WELCOME = ['Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot', 'facebookexternalhit', 'Twitterbot', 'Discordbot', 'Zalo'];

const BLOCKED = [...HTTP_CLIENTS, ...SCRAPER_AGENTS].map((name) => name.toLowerCase());

export function isBlockedAgent(userAgent: string): boolean {
  const ua = userAgent.trim().toLowerCase();
  if (WELCOME.some((name) => ua.includes(name.toLowerCase()))) return false;
  return !ua || BLOCKED.some((name) => ua.includes(name));
}

/** Requests per minute for one address. "data" is the router's own fetches, which hovering over links multiplies. */
export const LIMITS = { page: 120, data: 600, search: 20, searchData: 60 };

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

export type Refusal = { status: 403 } | { status: 429; retryAfter: number };

export function checkRequest(headers: Headers, pathname: string, ip: string | null, window: SlidingWindow, now: number): Refusal | null {
  if (isBlockedAgent(headers.get('user-agent') ?? '')) return { status: 403 };
  if (!ip) return null;
  // browsers send "empty" for fetch() and "document" for a navigation
  const isData = headers.get('sec-fetch-dest') === 'empty';
  let retryAfter = window.take(`${isData ? 'data' : 'page'}:${ip}`, isData ? LIMITS.data : LIMITS.page, now);
  if (!retryAfter && /^\/[^/]+\/search(\/|$)/.test(pathname)) {
    retryAfter = window.take(`${isData ? 'searchData' : 'search'}:${ip}`, isData ? LIMITS.searchData : LIMITS.search, now);
  }
  return retryAfter ? { status: 429, retryAfter } : null;
}
