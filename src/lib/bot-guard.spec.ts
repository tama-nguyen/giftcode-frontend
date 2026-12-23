import { describe, expect, it } from 'vitest';
import { checkRequest, clientIp, guardEnabled, isBlockedAgent, LIMITS, SlidingWindow } from './bot-guard';

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const headers = (values: Record<string, string> = {}) => new Headers({ 'user-agent': CHROME, ...values });

describe('user agents', () => {
  it.each([
    '', '  ', 'curl/8.7.1', 'Wget/1.21', 'python-requests/2.32', 'Python-urllib/3.12', 'python-httpx/0.28', 'aiohttp/3.9',
    'Scrapy/2.11 (+https://scrapy.org)', 'Go-http-client/1.1', 'node-fetch', 'axios/1.7', 'okhttp/4.12', 'Java/21.0.1',
    'libwww-perl/6.7', `${CHROME.replace('Chrome', 'HeadlessChrome')}`, 'Mozilla/5.0 PhantomJS/2.1',
    'Mozilla/5.0 (compatible; AhrefsBot/7.0)', 'SemrushBot', 'MJ12bot', 'DotBot', 'PetalBot', 'DataForSeoBot', 'Bytespider',
    'Mozilla/5.0 (compatible; GPTBot/1.2)', 'CCBot/2.0', 'ClaudeBot/1.0', 'PerplexityBot', 'Amazonbot', 'anthropic-ai', 'cohere-ai',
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
    Array.from({ length: count }, () => checkRequest(headers(extra), path, '1.1.1.1', window, 1000));

  it('allows the page limit per minute, then answers 429 with the wait', () => {
    const window = new SlidingWindow();
    expect(run(LIMITS.page, '/vi/games', {}, window).every((r) => r === null)).toBe(true);
    expect(run(1, '/vi/games', {}, window)).toEqual([{ status: 429, retryAfter: 60 }]);
    expect(checkRequest(headers(), '/vi/games', '2.2.2.2', window, 1000)).toBeNull();
    expect(checkRequest(headers(), '/vi/games', '1.1.1.1', window, 31_000)).toEqual({ status: 429, retryAfter: 30 });
    expect(checkRequest(headers(), '/vi/games', '1.1.1.1', window, 61_001)).toBeNull();
  });

  it('is tighter on search', () => {
    const results = run(LIMITS.search + 1, '/en/search');
    expect(results.filter((r) => r === null)).toHaveLength(LIMITS.search);
    expect(results.at(-1)).toMatchObject({ status: 429 });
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
    expect(checkRequest(headers(), '/vi', null, new SlidingWindow(), 0)).toBeNull();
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
