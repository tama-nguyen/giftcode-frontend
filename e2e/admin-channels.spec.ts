import { expect, test, type Page } from '@playwright/test';
import { apiLogin, createPublishedGame, login } from './helpers';

/** The "Kênh code" board. Reads the catalog's channels; only the publish test writes, on its own e2e game. */
const TS = Date.now().toString().slice(-7);
const SLUG = `e2e-channel-${TS}`;
const GAME = `E2E Channel ${TS}`;

const boardRow = (page: Page, game: string) => page.getByRole('row').filter({ hasText: game });
const searchBox = (page: Page) => page.getByRole('searchbox', { name: 'Tìm game' });

async function openBoard(page: Page, search = '') {
  await page.goto(`/admin/channels${search}`);
  await expect(page.getByRole('heading', { name: 'Kênh code', level: 1 })).toBeVisible();
}

test.beforeEach(async ({ page }) => { await login(page); });

test('the board lists games and a channel opens in a new tab', async ({ page }) => {
  await openBoard(page);
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  await searchBox(page).fill('Wuthering Waves');
  await expect(page).toHaveURL(/q=Wuthering/);
  const row = boardRow(page, 'Wuthering Waves');
  await expect(row).toBeVisible();

  const res = await page.request.get('/admin-api/code-channels?q=Wuthering%20Waves');
  const board = (await res.json()) as { items: { channels: { platform: string; url: string }[] }[] };
  const channel = board.items[0]!.channels.find((c) => c.platform === 'x' || c.platform === 'discord')!;
  expect(channel, 'Wuthering Waves has an X or Discord channel').toBeTruthy();
  const link = row.getByRole('link', { name: new RegExp(`^Mở ${channel.platform === 'x' ? 'X' : 'Discord'}( \\w+)? của Wuthering Waves$`) }).first();
  await expect(link).toHaveAttribute('href', channel.url);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
});

test('"only games with a signal" lives in the URL', async ({ page }) => {
  await openBoard(page);
  const only = page.getByRole('switch', { name: 'Chỉ game có tín hiệu' });
  await only.click();
  await expect(page).toHaveURL(/\/admin\/channels\?alert=1$/);
  await expect(only).toBeChecked();
  await page.reload();
  await expect(only).toBeChecked();
  await only.click();
  await expect(page).toHaveURL(/\/admin\/channels$/);
});

test('pasting a post finds the code and saves nothing until published', async ({ page }) => {
  const code = `E2EPASTE${TS}`;
  await openBoard(page);
  await page.getByRole('button', { name: 'Dán code' }).first().click();
  const paste = page.getByRole('dialog', { name: 'Dán code' });
  await paste.getByRole('textbox', { name: /^Nội dung bài đăng/ }).fill(`Wuthering Waves update! Redeem code: ${code} for 50 Astrite.`);
  await paste.getByRole('button', { name: 'Tách code' }).click();
  const pick = page.getByRole('dialog', { name: 'Chọn code để đăng' });
  await expect(pick.getByRole('checkbox', { name: code })).toBeChecked();
  await expect(pick.getByText(/Đoán từ bài: Wuthering Waves/)).toBeVisible();
  await expect(pick.getByRole('button', { name: 'Đăng 1 code' })).toBeEnabled();
  await pick.getByRole('button', { name: 'Hủy' }).click();
  await expect(pick).toBeHidden();
  const saved = (await (await page.request.get(`/admin-api/codes?q=${code}`)).json()) as { total: number };
  expect(saved.total).toBe(0);
});

test('publishing a pasted code from a game row saves it on that game', async ({ page, request }) => {
  const code = `E2EPUB${TS}`;
  const gameId = await createPublishedGame(request, await apiLogin(request), SLUG, GAME);
  await openBoard(page, `?q=${SLUG}`);
  await boardRow(page, GAME).getByRole('button', { name: 'Dán code' }).click();
  const paste = page.getByRole('dialog', { name: 'Dán code' });
  await paste.getByRole('textbox', { name: /^Nội dung bài đăng/ }).fill(`Redeem code: ${code} for 100 Gems.`);
  await paste.getByRole('button', { name: 'Tách code' }).click();
  await page.getByRole('dialog', { name: 'Chọn code để đăng' }).getByRole('button', { name: 'Đăng 1 code' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const saved = (await (await page.request.get(`/admin-api/codes?gameId=${gameId}`)).json()) as { items: { code: string; status: string }[] };
  expect(saved.items).toEqual([expect.objectContaining({ code, status: 'announced' })]);
});

test('on a 375px screen the page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openBoard(page);
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
