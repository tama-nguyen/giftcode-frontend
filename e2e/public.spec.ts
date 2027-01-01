import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { apiLogin, createPublishedGame, eventually } from './helpers';

/**
 * Public pages, run on desktop and on a phone. The codes they read are their own: a published e2e
 * game with live and expired codes, made through the admin API and removed by the teardown.
 * The game without codes is an e2e one too: catalog games get codes over time.
 */
const TS = Date.now().toString().slice(-7);
const EMPTY_GAME = `e2e-empty-${TS}`;
const SLUG = `e2e-public-${TS}`;
const GAME = `E2E Public ${TS}`;
const REWARD = `E2E Gems ${TS}`;
const LIVE = [`E2ELIVE${TS}A`, `E2ELIVE${TS}B`];
const EXPIRED = 23;

async function addCode(request: APIRequestContext, headers: Record<string, string>, gameId: string, code: string) {
  const res = await request.post('/admin-api/codes', { headers, data: { gameId, code, status: 'active', rewards: [{ itemName: REWARD, quantity: 10 }] } });
  expect(res.ok(), await res.text()).toBe(true);
  return ((await res.json()) as { id: string }).id;
}

/** Never let a test talk to Google: only the DOM is checked. */
async function blockGoogle(page: Page) {
  await page.route(/googlesyndication|googletagmanager|google-analytics|doubleclick/, (r) => r.abort());
}
/** Astryx Selector: a combobox button that opens a listbox. A click before hydration does nothing, so try again. */
async function pick(page: Page, scope: ReturnType<Page['locator']> | Page, label: string, option: string) {
  const choice = page.getByRole('option', { name: option, exact: true });
  await expect(async () => {
    if (!(await choice.isVisible())) await scope.getByRole('combobox', { name: label }).click();
    await expect(choice).toBeVisible({ timeout: 1000 });
  }).toPass();
  await choice.click();
}
const choose = (page: Page, choice: 'granted' | 'denied') => page.addInitScript((c) => localStorage.setItem('consent', JSON.stringify({ v: 1, at: Date.now(), choice: c })), choice);

test.beforeAll(async ({ playwright }, info) => {
  const request = await playwright.request.newContext({ baseURL: info.project.use.baseURL });
  const headers = await apiLogin(request);
  const gameId = await createPublishedGame(request, headers, SLUG, GAME);
  const ids: string[] = [];
  for (let i = 0; i < EXPIRED; i++) ids.push(await addCode(request, headers, gameId, `E2EOLD${TS}${String(i).padStart(2, '0')}`));
  const res = await request.post('/admin-api/codes/actions/bulk-set-status', { headers, data: { ids, status: 'expired', reason: 'e2e paging data' } });
  expect(res.ok(), await res.text()).toBe(true);
  for (const code of LIVE) await addCode(request, headers, gameId, code);
  await createPublishedGame(request, headers, EMPTY_GAME, `E2E Empty ${TS}`);
  await request.dispose();
});

test.beforeEach(async ({ page }) => { await blockGoogle(page); });

test('home renders in Vietnamese and switches language', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto('/vi');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Giftcode mới cho game bạn đang chơi');
  await expect(page.getByRole('heading', { name: 'Code mới nhất' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Game anime' })).toBeVisible();
  // the header has the switch on a phone, the left rail on a desktop
  await page.getByRole('link', { name: /^(EN|Ngôn ngữ · EN)$/ }).filter({ visible: true }).click();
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

test('root picks Vietnamese in Vietnam, English abroad, and keeps the visitor’s own choice', async ({ request, page }) => {
  const english = { 'accept-language': 'en-US,en;q=0.9' };
  const where = async (headers: Record<string, string>) =>
    (await request.get('/', { headers, maxRedirects: 0 })).headers()['location'];
  expect(await where({ ...english, 'cf-ipcountry': 'VN' })).toMatch(/\/vi$/);
  expect(await where({ ...english, 'cf-ipcountry': 'US' })).toMatch(/\/en$/);
  expect(await where({ ...english, 'cf-ipcountry': 'VN', cookie: 'lang=en' })).toMatch(/\/en$/);
  // a page that already names its language is never moved
  expect((await request.get('/en', { headers: { ...english, 'cf-ipcountry': 'VN' }, maxRedirects: 0 })).status()).toBe(200);

  await choose(page, 'denied');
  await page.goto('/vi');
  await page.getByRole('link', { name: /^(EN|Ngôn ngữ · EN)$/ }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  expect((await page.context().cookies()).find((c) => c.name === 'lang')?.value).toBe('en');
});

test('search by game and reward, expired filter, sort (vi)', async ({ page }) => {
  await choose(page, 'denied');
  // the game list behind the search is cached: poll until the new game is in it
  await eventually(page, '/vi/search', async () => {
    // one field on the page; the header hides its own here
    const form = page.getByRole('main').getByRole('search').first();
    await form.getByRole('searchbox', { name: 'Tìm code' }).fill(GAME);
    await form.getByRole('button', { name: 'Tìm' }).click();
    await expect(page).toHaveURL(/q=E2E/, { timeout: 3000 });
    await expect(page.locator(`[data-code="${LIVE[0]}"]`)).toBeVisible({ timeout: 3000 });
  });
  // status and order sit over the results, as on the latest page
  await pick(page, page.getByRole('search', { name: 'Lọc theo game' }), 'Sắp xếp', 'Sắp hết hạn');
  await expect(page).toHaveURL(/sort=expiring/);
  await page.goto(`/en/search?q=${encodeURIComponent(REWARD)}`);
  await expect(page.getByText(REWARD).first()).toBeVisible();
  await page.goto(`/en/search?q=${TS}&status=expired`);
  await expect(page.locator('[data-code^="E2EOLD"]').first()).toBeVisible();
  await expect(page.locator(`[data-code="${LIVE[0]}"]`)).toHaveCount(0);
});

test('game page: first code visible without scrolling, copy, feedback', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
  await choose(page, 'denied');
  // the rule is for a small phone (docs/FRONTEND.md 4), so both projects check it at that size
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(`/vi/games/${SLUG}/codes`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(GAME);
  const copy = page.getByRole('button', { name: 'Sao chép', exact: true }).first();
  const box = await copy.boundingBox();
  expect(box && box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  const code = await page.locator('[data-code]').first().getAttribute('data-code');
  await copy.click();
  await expect(page.getByRole('button', { name: 'Đã chép' }).first()).toBeVisible();
  // a toast confirms the copy
  await expect(page.getByRole('region', { name: 'Thông báo' }).getByText(`Đã chép ${code}`)).toBeVisible();
  await page.getByRole('button', { name: 'Dùng được', exact: true }).first().click();
  await expect(page.getByText('Cảm ơn')).toBeVisible();

  // a hint above the list, and nothing is said about a code with no expiry date
  await expect(page.getByRole('note').filter({ hasText: 'báo hết hạn' })).toBeVisible();
  await expect(page.getByText(/Chưa rõ hạn/)).toHaveCount(0);
  // the first code now shows the thanks line, so this is the other one
  // by kind: the thumbs-up above may still be in flight
  const posted = page.waitForResponse((r) => r.url().endsWith('/v1/feedback') && r.request().postDataJSON()?.kind === 'expired');
  await page.getByRole('button', { name: 'Báo hết hạn', exact: true }).first().click();
  const report = await posted;
  expect(report.ok(), `feedback: ${report.status()}`).toBe(true);
  await expect(page.getByText('Cảm ơn bạn đã báo cáo!')).toHaveCount(LIVE.length);
});

test('submit a code', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto(`/vi/submit?game=${SLUG}`);
  await page.getByRole('textbox', { name: /^Code/ }).fill(`E2ESUB${Date.now().toString().slice(-8)}`);
  await page.getByRole('button', { name: 'Gửi', exact: true }).click();
  const sent = page.getByText('Đã nhận');
  const limited = page.getByText('Bạn đã gửi quá nhiều code');
  await expect(sent.or(limited)).toBeVisible();
  test.skip(await limited.isVisible(), 'submission limit reached: run the API with RATE_LIMIT_SUBMIT_PER_HOUR=1000');
});

test('unknown game is a real 404; no horizontal scroll on main pages', async ({ page }) => {
  await choose(page, 'denied');
  const res = await page.goto('/en/games/does-not-exist/codes');
  expect(res?.status()).toBe(404);
  for (const path of ['/vi', '/vi/games', `/vi/games/${SLUG}/codes`, `/vi/games/${EMPTY_GAME}/codes`, '/vi/latest', `/vi/search?q=${TS}`, '/vi/submit', '/vi/privacy']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), path).toBe(false);
  }
});

test('cookie consent: defaults before a choice, reject works, the choice can be changed', async ({ page, request }) => {
  await apiLogin(request);
  const { tracking } = (await (await request.get('/admin-api/site')).json()) as { tracking: Record<string, string> };
  const asks = Object.values(tracking).some(Boolean) || !!process.env.NEXT_PUBLIC_ADSENSE_CLIENT || !!process.env.NEXT_PUBLIC_GA_ID;
  await page.goto('/vi');
  await expect(page.getByRole('heading', { name: 'Code mới nhất' })).toBeVisible();
  const banner = page.getByRole('region', { name: 'Cookie cho quảng cáo và thống kê' });
  // with no tracking or ad id there is nothing to consent to, so no banner; the flow needs one
  if (!asks) await expect(banner).toHaveCount(0);
  test.skip(!asks, 'no tracking or ad id is configured, so the site asks for no consent');
  await expect(banner).toBeVisible();
  const consentCalls = () => page.evaluate(() => (window.dataLayer ?? []).map((a) => Array.from(a as ArrayLike<unknown>)).filter((a) => a[0] === 'consent').map((a) => `${String(a[1])}:${(a[2] as { ad_storage: string }).ad_storage}`));
  expect(await consentCalls()).toEqual(['default:denied', 'default:granted']);
  await banner.getByRole('button', { name: 'Từ chối' }).click();
  await expect(banner).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-consent', 'denied');
  expect((await consentCalls()).at(-1)).toBe('update:denied');
  await page.reload();
  await expect(banner).toBeHidden();
  expect(await consentCalls()).toEqual(['default:denied', 'default:granted', 'update:denied']);
  // in the footer on a phone, in the left rail on a desktop
  await page.getByRole('button', { name: 'Cài đặt cookie' }).filter({ visible: true }).click();
  await expect(banner).toBeVisible();
  await banner.getByRole('button', { name: 'Cho phép' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-consent', 'granted');
  if (process.env.NEXT_PUBLIC_ADSENSE_CLIENT) await expect(page.locator('script#adsense')).toHaveCount(1);
});

/**
 * Turns ads on with one game-page AdSense placement (fake unit id) through the admin API. Returns the
 * undo, so the owner's switch and placements end as they were.
 */
async function ensureGamePlacement(request: APIRequestContext) {
  const headers = await apiLogin(request);
  const ads = (await (await request.get('/admin-api/ads')).json()) as { adsEnabled: boolean; placements: { id: string; slotKey: string; locale: string | null; enabled: boolean }[] };
  const found = ads.placements.find((x) => x.slotKey === 'game-mid' && x.locale === null);
  await request.patch('/admin-api/ad-settings', { headers, data: { adsEnabled: true } });
  let added = '';
  if (!found) {
    const res = await request.post('/admin-api/ad-placements', { headers, data: { slotKey: 'game-mid', pageType: 'game_detail', provider: 'adsense', config: { slotId: '9876543210' }, enabled: true } });
    expect(res.ok(), await res.text()).toBe(true);
    added = ((await res.json()) as { id: string }).id;
  } else if (!found.enabled) await request.patch(`/admin-api/ad-placements/${found.id}`, { headers, data: { enabled: true } });
  return async () => {
    if (added) await request.delete(`/admin-api/ad-placements/${added}`, { headers });
    else if (found && !found.enabled) await request.patch(`/admin-api/ad-placements/${found.id}`, { headers, data: { enabled: false } });
    await request.patch('/admin-api/ad-settings', { headers, data: { adsEnabled: ads.adsEnabled } });
  };
}

test('sponsor card: from the third copy, labelled, closable, and never opens anything by itself', async ({ page, context, request }) => {
  const headers = await apiLogin(request);
  const { adsEnabled } = (await (await request.get('/admin-api/ads')).json()) as { adsEnabled: boolean };
  await request.patch('/admin-api/ad-settings', { headers, data: { adsEnabled: true } });
  const res = await request.post('/admin-api/ad-placements', { headers, data: { slotKey: 'after-copy', pageType: 'game_detail', provider: 'sponsored', config: { title: 'E2E sponsor', url: 'https://example.com/' }, enabled: true } });
  expect(res.ok(), await res.text()).toBe(true);
  const { id } = (await res.json()) as { id: string };
  try {
    await choose(page, 'denied');
    const card = page.locator('[data-sponsor-card]');
    const copy = page.locator('#codes').getByRole('button', { name: /^(Sao chép|Đã chép)/ }).first();
    // the card is in the page once the placement has reached it through the outbox
    await eventually(page, `/vi/games/${SLUG}/codes`, async () => {
      await page.evaluate(() => localStorage.removeItem('copies'));
      await copy.click();
      await copy.click();
      await expect(card).toHaveCount(0);
      await copy.click();
      await expect(card).toBeVisible({ timeout: 1000 });
    });
    await expect(card).toContainText('Được tài trợ');
    await expect(card.getByRole('link')).toHaveAttribute('rel', /sponsored nofollow/);
    await expect(page).toHaveURL(new RegExp(`/vi/games/${SLUG}/codes$`));
    expect(context.pages()).toHaveLength(1);
    await card.getByRole('button', { name: 'Đóng' }).click();
    await expect(card).toHaveCount(0);
    await copy.click();
    await expect(card).toHaveCount(0);
  } finally {
    await request.delete(`/admin-api/ad-placements/${id}`, { headers });
    await request.patch('/admin-api/ad-settings', { headers, data: { adsEnabled } });
  }
});

test('ads: shown on a game with codes, never on a game without codes', async ({ page, request }) => {
  test.skip(!process.env.NEXT_PUBLIC_ADSENSE_CLIENT, 'needs NEXT_PUBLIC_ADSENSE_CLIENT (a fake ca-pub id is enough)');
  const restore = await ensureGamePlacement(request);
  try {
    await choose(page, 'granted');
    // the change reaches the page through the outbox and on-demand revalidation
    const slot = page.locator('aside[data-slot="game-mid"]');
    await eventually(page, `/vi/games/${SLUG}/codes`, () => expect(slot).toHaveCount(1, { timeout: 1000 }));
    await expect(slot).toContainText('Quảng cáo');
    await expect(slot.locator('ins.adsbygoogle')).toHaveAttribute('data-ad-client', process.env.NEXT_PUBLIC_ADSENSE_CLIENT!);
    // at least 32px between the last copy button and the ad
    const copy = await page.getByRole('button', { name: 'Sao chép', exact: true }).last().boundingBox();
    const ad = await slot.boundingBox();
    expect(ad!.y - (copy!.y + copy!.height)).toBeGreaterThanOrEqual(32);

    await page.goto(`/vi/games/${EMPTY_GAME}/codes`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-slot], [data-ad-unit], ins.adsbygoogle')).toHaveCount(0);
  } finally {
    await restore();
  }
});

/** AdSense stand-in: answers late, then fills every unit with a block the height the page reserved for it. */
const SLOW_ADSENSE = `setTimeout(() => {
  const fill = () => document.querySelectorAll('ins.adsbygoogle:empty').forEach((ins) => {
    const ad = document.createElement('div');
    ad.style.height = ins.style.minHeight || '250px';
    ad.textContent = 'fake ad';
    ins.append(ad);
  });
  fill();
  window.adsbygoogle = { push: fill };
}, 1500);`;

test('ads: a slow ad does not shift the page or move a Copy button', async ({ page, request }, info) => {
  test.skip(!process.env.NEXT_PUBLIC_ADSENSE_CLIENT, 'needs NEXT_PUBLIC_ADSENSE_CLIENT (a fake ca-pub id is enough)');
  test.skip(info.project.name !== 'mobile', 'measured on the phone layout');
  const restore = await ensureGamePlacement(request);
  try {
    await choose(page, 'granted');
    await page.addInitScript(() => {
      const w = window as unknown as { cls: number };
      w.cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) w.cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    // registered after the blanket Google block, so it wins for this one script
    await page.route(/adsbygoogle\.js/, (r) => r.fulfill({ contentType: 'application/javascript', body: SLOW_ADSENSE }));
    const slot = page.locator('aside[data-slot="game-mid"]');
    await eventually(page, `/vi/games/${SLUG}/codes`, () => expect(slot).toHaveCount(1, { timeout: 1000 }));
    const copy = page.getByRole('button', { name: 'Sao chép', exact: true }).last();
    // position in the document, so scrolling does not count as moving
    const place = async () => copy.evaluate((el) => ({ x: el.getBoundingClientRect().x, y: el.getBoundingClientRect().y + window.scrollY }));
    const before = await place();
    await slot.scrollIntoViewIfNeeded();
    await expect(slot.getByText('fake ad')).toBeVisible();
    expect(await place()).toEqual(before);
    expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBeLessThan(0.1);
  } finally {
    await restore();
  }
});

test('game page: status tab, sort and search live in the URL and Back undoes them', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto(`/vi/games/${SLUG}/codes`);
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
  await page.goto(`/vi/games/${SLUG}/codes?q=gem`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/vi/games/${SLUG}/codes$`));
});

test('game page: known rewards first, no filler text, redeem guide or game info', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto(`/vi/games/${SLUG}/codes`);
  const main = page.getByRole('main');
  const groups = main.locator('[data-reward-group]');
  await expect(groups.first()).toBeVisible();
  for (const text of await groups.allTextContents()) expect(text).toMatch(/^(Đã biết phần thưởng|Chưa rõ phần thưởng)/);
  await expect(main.getByText('Chưa ghi phần thưởng')).toHaveCount(0);
  await expect(main.getByText(/^Đăng .* trước/)).toHaveCount(0);
  await expect(main.getByRole('heading', { name: /Cách nhập code|Hướng dẫn|Câu hỏi thường gặp|Thông tin game/ })).toHaveCount(0);
});

test('game page: expired codes sit collapsed under the list, without ads', async ({ page }) => {
  await choose(page, 'denied');
  const block = page.locator('#expired');
  await eventually(page, `/vi/games/${SLUG}/codes`, async () => {
    await expect(block.getByRole('button', { name: `Code đã hết hạn (${EXPIRED})` })).toBeVisible({ timeout: 3000 });
  });
  // in the HTML before anyone opens it, so an old code still finds the page
  await expect(block.locator('[data-code^="E2EOLD"]')).toHaveCount(20);
  await expect(block.locator('[data-code]').first()).toBeHidden();
  await expect(block.locator('ins.adsbygoogle')).toHaveCount(0);
  await expect(async () => {
    await block.getByRole('button').first().click();
    await expect(block.locator('[data-code]').first()).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(block.getByRole('link', { name: 'Xem tất cả' })).toHaveAttribute('href', `/vi/games/${SLUG}/codes?status=expired`);
});

test('game page: the expired tab pages by 20', async ({ page }) => {
  await choose(page, 'denied');
  await page.goto(`/vi/games/${SLUG}/codes?status=expired`);
  const pager = page.locator('[data-pager]');
  await expect(pager).toBeVisible();
  await expect(page.locator('[data-code]')).toHaveCount(20);
  const first = await page.locator('[data-code]').first().getAttribute('data-code');
  await pager.getByRole('link', { name: /(trang|page) 2/i }).click();
  await expect(page).toHaveURL(/status=expired&page=2/);
  await expect(page.locator('[data-code]').first()).not.toHaveAttribute('data-code', first!);
  await page.goBack();
  await expect(page).toHaveURL(/status=expired$/);
});
