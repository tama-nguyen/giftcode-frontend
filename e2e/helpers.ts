import { expect, type APIRequestContext, type Page } from '@playwright/test';

/** Shared by the specs and the teardown: the admin login and the calls through the /admin-api rewrite. */
export const EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'owner@example.com';
export const PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? 'correct horse battery';

/** Signs in on the request context (the session cookie stays on it) and returns the headers mutations need. */
export async function apiLogin(request: APIRequestContext) {
  const res = await request.post('/admin-api/auth/login', { data: { email: EMAIL, password: PASSWORD } });
  expect(res.ok(), `admin login: ${res.status()}`).toBe(true);
  return { 'x-csrf-token': ((await res.json()) as { csrfToken: string }).csrfToken };
}

export async function login(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(EMAIL);
  await page.getByLabel('Mật khẩu').fill(PASSWORD);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('heading', { name: 'Tổng quan', level: 1 })).toBeVisible();
}

export async function createPublishedGame(request: APIRequestContext, headers: Record<string, string>, slug: string, name: string) {
  const res = await request.post('/admin-api/games', { headers, data: { slug, translations: { vi: { name }, en: { name } } } });
  expect(res.ok(), await res.text()).toBe(true);
  const { id } = (await res.json()) as { id: string };
  const published = await request.post(`/admin-api/games/${id}/actions/publish`, { headers });
  expect(published.ok(), await published.text()).toBe(true);
  return id;
}

/**
 * Public pages are ISR and change only after the outbox has revalidated them, and even then the first
 * request may still get the old page: load again until the check passes.
 */
export async function eventually(page: Page, path: string, check: () => Promise<void>) {
  await expect(async () => {
    await page.goto(path);
    await check();
  }).toPass({ timeout: 90_000 });
}
