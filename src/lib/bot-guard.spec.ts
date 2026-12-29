import { describe, expect, it } from 'vitest';
import { assetBucket, checkRequest, claimedCrawler, type CrawlerCheck, clientIp, guardEnabled, isBlockedAgent, LIMITS, networkOf, SlidingWindow } from './bot-guard';

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const at = (path: string) => new URL(path, 'http://localhost');
const headers = (values: Record<string, string> = {}) => new Headers({ 'user-agent': CHROME, ...values });

describe('user agents', () => {
  it.each([
    '', '  ', 'curl/8.7.1', 'Wget/1.21', 'python-requests/2.32', 'Python-urllib/3.12', 'python-httpx/0.28', 'aiohttp/3.9',
    'Scrapy/2.11 (+https://scrapy.org)', 'Go-http-client/1.1', 'node-fetch', 'axios/1.7', 'okhttp/4.12', 'Java/21.0.1',
    'libwww-perl/6.7', `${CHROME.replace('Chrome', 'HeadlessChrome')}`, 'Mozilla/5.0 PhantomJS/2.1',
    'Mozilla/5.0 (compatible; AhrefsBot/7.0)', 'SemrushBot', 'MJ12bot', 'DotBot', 'PetalBot', 'DataForSeoBot', 'Bytespider',
    'Mozilla/5.0 (compatible; GPTBot/1.2)', 'CCBot/2.0', 'ClaudeBot/1.0', 'PerplexityBot', 'Amazonbot', 'anthropic-ai', 'cohere-ai',
    'Mozilla/5.0 (compatible; ChatGPT-User/1.0)', 'Claude-User/1.0', 'OAI-SearchBot/1.0', 'meta-externalagent/1.1', 'undici', 'PostmanRuntime/7.4',
  ])('refuses %j', (ua) => expect(isBlockedAgent(ua)).toBe(true));

  it.each([
    CHROME,
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; bingbot/2.0)', 'DuckDuckBot/1.1', 'Mozilla/5.0 (Macintosh) Safari/605.1 (Applebot/0.1)',
    'facebookexternalhit/1.1', 'Twitterbot/1.0', 'Mozilla/5.0 (compatible; Discordbot/2.0)',
    'Mozilla/5.0 (iPhone) Mobile/15E148 Zalo iOS/600', 'Zalo okhttp/4.9',
  ])('lets %j through', (ua) => expect(isBlockedAgent(ua)).toBe(false));
});

describe('rate limit', () => {
  const run = (count: number, path: string, extra: Record<string, string> = {}, window = new SlidingWindow()) =>
    Array.from({ length: count }, () => checkRequest(headers(extra), at(path), '1.1.1.1', window, 1000));

  it('still limits public addresses that look close to private ones', () => {
    const window = new SlidingWindow();
    const results = Array.from({ length: LIMITS.page + 1 }, () => checkRequest(headers(), at('/vi/games'), '172.32.0.1', window, 0));
    expect(results.at(-1)).toMatchObject({ status: 429 });
  });

  it('keeps the sitemap answering while share images run out of their own limit', () => {
    const window = new SlidingWindow();
    for (let i = 0; i < LIMITS.file + 5; i++) checkRequest(headers(), at('/og/game/vi/x'), '1.1.1.1', window, 0);
    expect(checkRequest(headers(), at('/og/game/vi/y'), '1.1.1.1', window, 0)).toMatchObject({ status: 429 });
    expect(checkRequest(headers(), at('/sitemap.xml'), '1.1.1.1', window, 0)).toBeNull();
  });

  it('never limits the server itself, which warms every page after a deploy', () => {
    for (const ip of ['127.0.0.1', '::1', '172.23.0.1', '10.0.0.5']) {
      const window = new SlidingWindow();
      const results = Array.from({ length: LIMITS.page + 5 }, () => checkRequest(headers(), at('/vi/games'), ip, window, 0));
      expect(results.every((r) => r === null)).toBe(true);
    }
  });

  it('allows the page limit per minute, then answers 429 with the wait', () => {
    const window = new SlidingWindow();
    expect(run(LIMITS.page, '/vi/games', {}, window).every((r) => r === null)).toBe(true);
    expect(run(1, '/vi/games', {}, window)).toEqual([{ status: 429, retryAfter: 60 }]);
    expect(checkRequest(headers(), at('/vi/games'), '2.2.2.2', window, 1000)).toBeNull();
    expect(checkRequest(headers(), at('/vi/games'), '1.1.1.1', window, 31_000)).toEqual({ status: 429, retryAfter: 30 });
    expect(checkRequest(headers(), at('/vi/games'), '1.1.1.1', window, 61_001)).toBeNull();
  });

  it('is tighter on search', () => {
    const results = run(LIMITS.search + 1, '/en/search');
    expect(results.filter((r) => r === null)).toHaveLength(LIMITS.search);
    expect(results.at(-1)).toMatchObject({ status: 429 });
  });

  it.each(['/vi/games?q=a', '/en/games/lords-mobile/codes?q=gem'])('counts %s as a search', (path) => {
    expect(run(LIMITS.search + 1, path).at(-1)).toMatchObject({ status: 429 });
  });

  it.each([
    ['/og/game/vi/x', 'file'], ['/sitemap.xml', 'crawl'], ['/vi/latest/feed.xml', 'file'], ['/v1/feedback', 'write'], ['/admin-api/codes', 'admin'],
  ] as const)('limits %s on its own', (path, bucket) => {
    expect(assetBucket(path)).toBe(bucket);
    const results = run(LIMITS[bucket] + 1, path);
    expect(results.filter((r) => r === null)).toHaveLength(LIMITS[bucket]);
  });

  it('leaves pages out of the other limits', () => expect(assetBucket('/vi/latest')).toBeNull());

  it('counts one IPv6 network as one visitor', () => {
    expect(networkOf('2001:db8:1:2:aaaa::1')).toBe(networkOf('2001:0db8:0001:0002:bbbb:0:0:9'));
    expect(networkOf('2001:db8::1')).toBe('2001:db8:0:0');
    expect(networkOf('2001:db8:1:3::1')).not.toBe(networkOf('2001:db8:1:2::1'));
    expect(networkOf('1.2.3.4')).toBe('1.2.3.4');
  });

  it('counts the router fetches apart, so link prefetching does not lock a reader out', () => {
    const window = new SlidingWindow();
    expect(run(300, '/vi', { 'sec-fetch-dest': 'empty' }, window).every((r) => r === null)).toBe(true);
    expect(run(1, '/vi', { 'sec-fetch-dest': 'document' }, window)).toEqual([null]);
  });

  it('drops the quietest address when the table is full', () => {
    const window = new SlidingWindow(2);
    window.take('a', 1, 1);
    window.take('b', 1, 2);
    window.take('c', 1, 3);
    expect(window.take('a', 1, 4)).toBe(0);
    expect(window.take('c', 1, 5)).toBeGreaterThan(0);
  });

  it('does not count when the address is unknown', () => {
    expect(checkRequest(headers(), at('/vi'), null, new SlidingWindow(), 0)).toBeNull();
  });
});

describe('settings', () => {
  it('is on by default only in production', () => {
    expect(guardEnabled({ NODE_ENV: 'production' })).toBe(true);
    expect(guardEnabled({ NODE_ENV: 'development' })).toBe(false);
    expect(guardEnabled({ NODE_ENV: 'development', BOT_GUARD: 'on' })).toBe(true);
    expect(guardEnabled({ NODE_ENV: 'production', BOT_GUARD: 'off' })).toBe(false);
  });

  it('reads the last forwarded entry, only behind a trusted proxy', () => {
    const forwarded = new Headers({ 'x-forwarded-for': '6.6.6.6, 1.2.3.4' });
    expect(clientIp(forwarded, true)).toBe('1.2.3.4');
    expect(clientIp(forwarded, false)).toBeNull();
    expect(clientIp(new Headers(), true)).toBeNull();
  });
});

describe('crawler claims', () => {
  const ua = (name: string) => new Headers({ 'user-agent': `Mozilla/5.0 (compatible; ${name}/2.1; +http://www.google.com/bot.html)` });
  const google: CrawlerCheck = (crawler, ip) => (crawler === 'google' && ip.startsWith('66.249.') ? 'genuine' : 'fake');

  it('names the crawlers whose addresses are published', () => {
    expect(claimedCrawler('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe('google');
    expect(claimedCrawler('Mozilla/5.0 (compatible; bingbot/2.0)')).toBe('bing');
    expect(claimedCrawler('facebookexternalhit/1.1')).toBeNull();
  });

  it('refuses a Googlebot claim from an address Google does not use', () => {
    const window = new SlidingWindow();
    const url = new URL('https://example.com/vi');
    expect(checkRequest(ua('Googlebot'), url, '66.249.66.1', window, 0, google)).toBeNull();
    expect(checkRequest(ua('Googlebot'), url, '45.12.1.9', window, 0, google)).toEqual({ status: 403 });
    // no address behind a trusted proxy, or the server itself: nothing to check against
    expect(checkRequest(ua('Googlebot'), url, null, window, 0, google)).toBeNull();
    expect(checkRequest(ua('Googlebot'), url, '127.0.0.1', window, 0, google)).toBeNull();
  });

  it('gives a checked crawler its own limit and an unchecked claim the visitor limit', () => {
    const url = new URL('https://example.com/vi/games');
    const run = (ip: string, verify?: typeof google) => {
      const window = new SlidingWindow();
      return Array.from({ length: LIMITS.page + 1 }, () => checkRequest(ua('Googlebot'), url, ip, window, 0, verify)).at(-1);
    };
    expect(run('66.249.66.1', google)).toBeNull();
    // no list at hand: not refused, but not trusted either
    expect(run('45.12.1.9')).toMatchObject({ status: 429 });
  });
});
