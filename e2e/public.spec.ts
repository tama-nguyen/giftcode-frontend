import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

/**
 * Public pages, run on desktop and on a phone. Needs the demo data (`seed:demo`): Genshin Impact has live DEMO codes.
 * A game without codes is taken from E2E_EMPTY_GAME (default tears-of-themis, a catalog game with no codes yet).
 */
const EMPTY_GAME = process.env.E2E_EMPTY_GAME ?? 'tears-of-themis';
const EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'owner@example.com';
const PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? 'correct horse battery';

/** Never let a test talk to Google: the client id is fake and only the DOM is checked. */
async function blockGoogle(page: Page) {
  await page.route(/googlesyndication|googletagmanager|google-analytics|doubleclick/, (r) => r.abort());
}
/** Astryx Selector: a combobox button that opens a listbox. */
async function pick(page: Page, scope: ReturnType<Page['locator']> | Page, label: string, option: string) {
  await scope.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}
const choose = (page: Page, choice: 'granted' | 'denied') => page.addInitScript((c) => localStorage.setItem('consent', JSON.stringify({ v: 1, at: Date.now(), choice: c })), choice);

test.beforeEach(async ({ page }) => { await blockGoogle(page); });

test('home renders in Vietnamese and switches language', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto('/vi');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Giftcode mới cho game bạn đang chơi');
  await expect(page.getByRole('heading', { name: 'Code mới nhất' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Game anime' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Fresh gift codes');
});

test('root redirects by Accept-Language', async ({ browser }) => {
  const ctx = await browser.newContext({ locale: 'vi-VN', extraHTTPHeaders: { 'accept-language': 'vi-VN,vi;q=0.9' } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/vi$/);
  await ctx.close();
});

test('search by game and reward, expired filter, sort (vi)', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto('/vi/search');
  // one field on the page; the header hides its own here
  const form = page.getByRole('main').getByRole('search').first();
  await form.getByRole('searchbox', { name: 'Tìm code' }).fill('genshin');
  await form.getByRole('button', { name: 'Tìm' }).click();
  await expect(page).toHaveURL(/q=genshin/);
  // status and order sit over the results, as on the latest page
  await pick(page, page.getByRole('search', { name: 'Lọc theo game' }), 'Sắp xếp', 'Sắp hết hạn');
  await expect(page).toHaveURL(/sort=expiring/);
  await expect(page.getByText('Genshin Impact').first()).toBeVisible();
  await page.goto('/en/search?q=primogems');
  await expect(page.getByText('Primogems').first()).toBeVisible();
  await page.goto('/en/search?q=primogems&status=expired');
  await expect(page.getByText('NEWYEAR27')).toHaveCount(0);
});

test('game page: first code visible without scrolling, copy, feedback', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
  await choose(page, 'denied');
  await page.goto('/vi/games/genshin-impact/codes');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Genshin Impact');
  const copy = page.getByRole('button', { name: 'Sao chép', exact: true }).first();
  const box = await copy.boundingBox();
  expect(box && box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  const code = await page.locator('[data-code]').first().getAttribute('data-code');
  await copy.click();
  await expect(page.getByRole('button', { name: 'Đã chép' }).first()).toBeVisible();
  // a toast confirms the copy, and the card remembers it on this device
  await expect(page.getByRole('region', { name: 'Thông báo' }).getByText(`Đã chép ${code}`)).toBeVisible();
  await page.reload();
  await expect(page.locator(`[data-code="${code}"]`).getByText('Đã copy')).toBeVisible();
  await page.getByRole('button', { name: 'Dùng được' }).first().click();
  await expect(page.getByText('Cảm ơn')).toBeVisible();
});

test('submit a code', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto('/vi/submit');
  await page.getByRole('textbox', { name: /^Code/ }).fill(`E2ESUB${Date.now().toString().slice(-8)}`);
  await page.getByRole('button', { name: 'Gửi', exact: true }).click();
  await expect(page.getByText('Đã nhận')).toBeVisible();
});

test('unknown game is a real 404; no horizontal scroll on main pages', async ({ page }) => {
  await choose(page, 'denied');
  const res = await page.goto('/en/games/does-not-exist/codes');
  expect(res?.status()).toBe(404);
  for (const path of ['/vi', '/vi/games', '/vi/games/genshin-impact/codes', `/vi/games/${EMPTY_GAME}/codes`, '/vi/latest', '/vi/search?q=genshin', '/vi/submit', '/vi/privacy']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), path).toBe(false);
  }
});

test('cookie consent: nothing from Google before a choice, reject works, choice can be changed in the footer', async ({ page }) => {
  await page.goto('/vi');
  const banner = page.getByRole('region', { name: 'Cookie cho quảng cáo và thống kê' });
  await expect(banner).toBeVisible();
  await expect(page.locator('script#adsense, script#ga4')).toHaveCount(0);
  await banner.getByRole('button', { name: 'Từ chối' }).click();
  await expect(banner).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-consent', 'denied');
  await page.reload();
  await expect(banner).toBeHidden();
  await expect(page.locator('script#adsense, script#ga4')).toHaveCount(0);
  await page.getByRole('contentinfo').getByRole('button', { name: 'Cài đặt cookie' }).click();
  await expect(banner).toBeVisible();
  await banner.getByRole('button', { name: 'Cho phép' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-consent', 'granted');
  if (process.env.NEXT_PUBLIC_ADSENSE_CLIENT) await expect(page.locator('script#adsense')).toHaveCount(1);
});

/** Ensures one enabled AdSense placement exists on game pages (fake unit id), through the admin API. */
async function ensureGamePlacement(request: APIRequestContext) {
  const login = await request.post('/admin-api/auth/login', { data: { email: EMAIL, password: PASSWORD } });
  expect(login.ok()).toBe(true);
  const headers = { 'x-csrf-token': ((await login.json()) as { csrfToken: string }).csrfToken };
  await request.put('/admin-api/ads/enabled', { headers, data: { enabled: true } });
  const ads = (await (await request.get('/admin-api/ads')).json()) as { placements: { id: string; slot_key: string; locale: string | null; enabled: boolean }[] };
  const p = ads.placements.find((x) => x.slot_key === 'game-mid' && x.locale === null);
  if (!p) await request.post('/admin-api/ads/placements', { headers, data: { slotKey: 'game-mid', pageType: 'game_detail', provider: 'adsense', config: { slotId: '1234567890' }, enabled: true } });
  else if (!p.enabled) await request.patch(`/admin-api/ads/toggle/placements/${p.id}`, { headers, data: { enabled: true } });
}

test('ads: shown after consent on a game with codes, never on a game without codes', async ({ page, request }) => {
  test.skip(!process.env.NEXT_PUBLIC_ADSENSE_CLIENT, 'needs NEXT_PUBLIC_ADSENSE_CLIENT (a fake ca-pub id is enough)');
  await ensureGamePlacement(request);
  await choose(page, 'granted');
  // the change reaches the page through the outbox and on-demand revalidation
  await expect(async () => {
    await page.goto('/vi/games/genshin-impact/codes');
    await expect(page.locator('aside[data-slot="game-mid"]')).toHaveCount(1, { timeout: 1000 });
  }).toPass({ timeout: 90_000 });
  const slot = page.locator('aside[data-slot="game-mid"]');
  await expect(slot).toContainText('Quảng cáo');
  await expect(slot.locator('ins.adsbygoogle')).toHaveAttribute('data-ad-client', process.env.NEXT_PUBLIC_ADSENSE_CLIENT!);
  // at least 32px between the last copy button and the ad
  const copy = await page.getByRole('button', { name: 'Sao chép', exact: true }).last().boundingBox();
  const ad = await slot.boundingBox();
  expect(ad!.y - (copy!.y + copy!.height)).toBeGreaterThanOrEqual(32);

  await page.goto(`/vi/games/${EMPTY_GAME}/codes`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('[data-slot], [data-ad-unit], ins.adsbygoogle')).toHaveCount(0);
});

/** Makes sure a game has more than one page (20) of expired codes, through the admin API. */
async function ensureExpiredCodes(request: APIRequestContext, slug: string, want = 23) {
  const login = await request.post('/admin-api/auth/login', { data: { email: EMAIL, password: PASSWORD } });
  expect(login.ok()).toBe(true);
  const headers = { 'x-csrf-token': ((await login.json()) as { csrfToken: string }).csrfToken };
  const games = (await (await request.get(`/admin-api/games?limit=5&offset=0&q=${slug}`)).json()) as { items: { id: string; slug: string }[] };
  const gameId = games.items.find((g) => g.slug === slug)!.id;
  const have = (await (await request.get(`/admin-api/giftcodes?limit=1&offset=0&gameId=${gameId}&status=EXPIRED`)).json()) as { total: number };
  if (have.total >= want) return;
  const run = Date.now().toString().slice(-6);
  const ids: string[] = [];
  for (let i = have.total; i < want; i++) {
    const r = await request.post('/admin-api/giftcodes', { headers, data: { gameId, code: `E2EOLD${run}${String(i).padStart(2, '0')}`, status: 'ACTIVE', rewards: [{ itemName: 'Primogems', quantity: 10 + i }] } });
    expect(r.ok(), await r.text()).toBe(true);
    ids.push(((await r.json()) as { id: string }).id);
  }
  const r = await request.post('/admin-api/giftcodes/bulk-status', { headers, data: { ids, to: 'EXPIRED', reason: 'e2e paging data' } });
  expect(r.ok(), await r.text()).toBe(true);
}

test('game page: status tab, sort and search live in the URL and Back undoes them', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto('/vi/games/genshin-impact/codes');
  const bar = page.getByRole('search', { name: 'Lọc code' });
  await bar.getByRole('link', { name: /Hết hạn/ }).click();
  await expect(page).toHaveURL(/\?status=expired$/);
  await pick(page, bar, 'Sắp xếp', 'Sắp hết hạn');
  await expect(page).toHaveURL(/status=expired&sort=expiring/);
  await page.goBack();
  await expect(page).toHaveURL(/\?status=expired$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/codes$/);
  // search waits for a pause in typing, then filters on the server
  await bar.getByRole('searchbox', { name: 'Tìm code hoặc phần thưởng' }).fill('zzzz-nothing');
  await expect(page).toHaveURL(/q=zzzz-nothing/);
  await expect(page.getByRole('heading', { name: 'Không có code nào khớp bộ lọc' })).toBeVisible();
  await page.getByRole('link', { name: 'Bỏ bộ lọc' }).click();
  await expect(page).toHaveURL(/\/codes$/);
  await expect(page.locator('[data-code]').first()).toBeVisible();
  // a filtered view is never indexed, and points its canonical at the plain page
  await page.goto('/vi/games/genshin-impact/codes?q=gem');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/vi\/games\/genshin-impact\/codes$/);
});

test('game page: codes are grouped under day headings', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto('/vi/games/genshin-impact/codes?status=all');
  const headings = page.locator('[data-day-group]');
  await expect(headings.first()).toBeVisible();
  for (const text of await headings.allTextContents()) expect(text).toMatch(/^(Hôm nay|Hôm qua|\d{2}\/\d{2}\/\d{4}|Không rõ ngày)/);
  await page.goto('/en/games/genshin-impact/codes?status=all');
  for (const text of await page.locator('[data-day-group]').allTextContents()) expect(text).toMatch(/^(Today|Yesterday|[A-Z][a-z]{2} \d{1,2}, \d{4}|Date not known)/);
});

test('game page: the expired tab pages by 20', async ({ page, request }) => {
  await ensureExpiredCodes(request, 'genshin-impact');
  await choose(page, 'denied');
  // new codes reach the page through the outbox and a short cache
  await expect(async () => {
    await page.goto('/vi/games/genshin-impact/codes?status=expired');
    await expect(page.locator('[data-pager]')).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 90_000 });
  await expect(page.locator('[data-code]')).toHaveCount(20);
  const first = await page.locator('[data-code]').first().getAttribute('data-code');
  const pager = page.locator('[data-pager]');
  const more = pager.getByRole('link', { name: 'Xem thêm' });
  if (await more.isVisible()) await more.click();
  else await pager.getByRole('button', { name: 'Đến trang 2' }).click();
  await expect(page).toHaveURL(/status=expired&page=2/);
  await expect(page.locator('[data-code]').first()).not.toHaveAttribute('data-code', first!);
  await page.goBack();
  await expect(page).toHaveURL(/status=expired$/);
});
