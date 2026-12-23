import { expect, test, type Page } from '@playwright/test';
import { apiLogin, EMAIL, eventually, login, PASSWORD } from './helpers';

/** Admin flows on desktop. Runs in order: later tests use the game created by the second one. */
const TS = Date.now().toString().slice(-7);
const SLUG = `e2e-game-${TS}`;
const GAME = `E2E Game ${TS}`;
const CODE = `E2ECODE${TS}`;

/** Astryx Selector: a combobox button that opens a listbox. */
async function pick(page: Page, scope: Page | ReturnType<Page['locator']>, label: string, option: string | RegExp) {
  // a searchable Selector renders as a button named "<label> <current value>"
  const esc = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  await scope.getByRole('combobox', { name: label, exact: true }).or(scope.getByRole('button', { name: new RegExp(`^${esc} `) })).first().click();
  await page.getByRole('option', { name: option }).first().click();
}
const row = (page: Page, text: string) => page.getByRole('row').filter({ hasText: text });
const toast = (page: Page, text: string | RegExp) => expect(page.getByRole('region', { name: 'Thông báo' }).getByText(text).first()).toBeVisible();
/** The confirm: an alert dialog, or a plain dialog when it asks for a reason. */
const confirmBox = (page: Page) => page.getByRole('alertdialog').or(page.getByRole('dialog').filter({ has: page.getByLabel('Lý do') }));
async function confirmWith(page: Page, button: string) {
  const dialog = confirmBox(page);
  await dialog.getByRole('button', { name: button, exact: true }).click();
  await expect(dialog).toBeHidden();
}
async function openGame(page: Page) {
  await page.goto('/admin/games');
  // the filter applies as you type, there is no search button
  await page.getByRole('searchbox', { name: 'Tìm theo tên, tên khác hoặc slug' }).fill(SLUG);
  await row(page, SLUG).getByRole('link').first().click();
  await expect(page.getByRole('heading', { name: GAME, level: 1 })).toBeVisible();
}

test.describe.configure({ mode: 'serial' });

test('admin login: guard, wrong password, success, sidebar', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel('Email').fill(EMAIL);
  await page.getByLabel('Mật khẩu').fill('definitely wrong password');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'chưa đúng' }).first()).toBeVisible();
  await page.getByLabel('Mật khẩu').fill(PASSWORD);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('heading', { name: 'Tổng quan', level: 1 })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Quản trị' });
  await nav.getByRole('link', { name: 'Nguồn đồng bộ' }).click();
  await expect(page.getByRole('heading', { name: 'Nguồn đồng bộ', level: 1 })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Nguồn đồng bộ' })).toHaveAttribute('aria-current', 'page');
});

test('admin: create, publish and unpublish a game', async ({ page }) => {
  await login(page);
  await page.goto('/admin/games/new');
  await page.getByLabel('Slug').fill(SLUG);
  await page.getByLabel('Tên (Tiếng Việt)').fill(`${GAME}`);
  await page.getByRole('tab', { name: 'English' }).click();
  await page.getByLabel('Tên (English)').fill(GAME);
  await page.getByLabel('Đăng ngay (cần ít nhất một ngôn ngữ)').check();
  await page.getByRole('button', { name: 'Tạo game' }).click();
  await expect(page).toHaveURL(/\/admin\/games\/\d+$/);
  await expect(page.getByText('Đang hiện', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ẩn (về nháp)' }).click();
  await confirmWith(page, 'Ẩn (về nháp)');
  await expect(page.getByText('Bản nháp', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Đăng game' }).click();
  await expect(page.getByText('Đang hiện', { exact: true })).toBeVisible();
});

test('admin: edit a game and upload a cover image, visible on the public page', async ({ page }) => {
  await login(page);
  await openGame(page);
  await page.getByRole('tab', { name: 'English' }).click();
  await page.getByLabel('Câu giới thiệu (English)').fill(`Tagline ${TS}`);
  await page.getByLabel('Hướng dẫn (English)').fill('## Pro tips\n- be quick');
  await page.getByLabel('Dùng màu này').check();
  // 1x1 PNG
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.getByLabel('Chọn ảnh bìa').setInputFiles({ name: 'cover.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Ảnh bìa cần mô tả' }).first()).toBeVisible();
  await page.getByLabel('Mô tả ảnh (Tiếng Việt)').fill('Ảnh bìa E2E');
  await page.getByLabel('Mô tả ảnh (English)').fill('E2E cover');
  await page.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await toast(page, 'Đã lưu thay đổi.');

  // the public page does not show the tagline; the guide and the uploaded cover prove the save
  const cover = page.locator('header img[src*="/media/"]');
  await eventually(page, `/en/games/${SLUG}/codes`, async () => {
    await expect(page.getByRole('heading', { name: 'Pro tips' })).toBeVisible({ timeout: 2000 });
    await expect(cover).toBeVisible({ timeout: 2000 });
  });
  await expect.poll(() => cover.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});

test('admin: code CRUD, bulk change, quick import, code links', async ({ page }) => {
  await login(page);
  await page.goto('/admin/codes');
  await page.getByRole('button', { name: 'Thêm code' }).click();
  const dialog = page.getByRole('dialog', { name: 'Thêm code' });
  await pick(page, dialog, 'Game', GAME);
  await dialog.getByRole('textbox', { name: /^Code( Bắt buộc)?$/ }).fill(CODE);
  await dialog.getByLabel('Phần thưởng').fill('Gems x77, Mora x1000');
  await pick(page, dialog, 'Trạng thái ban đầu', 'Còn hạn');
  await dialog.getByRole('button', { name: 'Thêm code' }).click();
  await toast(page, 'Đã thêm code.');

  // the codes search applies as you type
  await page.getByRole('searchbox', { name: 'Tìm theo code hoặc tên game' }).fill(CODE);
  const line = row(page, CODE);
  await expect(line).toContainText('Gems ×77');

  await line.getByRole('button', { name: `Sửa ${CODE}` }).click();
  const edit = page.getByRole('dialog', { name: `Sửa ${CODE}` });
  await edit.getByLabel('Phần thưởng').fill('Gems x99');
  await edit.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(line).toContainText('Gems ×99');

  await line.getByRole('checkbox').check();
  await page.getByLabel('Thao tác hàng loạt').getByRole('button', { name: 'Đổi trạng thái' }).click();
  await page.getByRole('menuitem', { name: 'Hết hạn', exact: true }).click();
  await confirmBox(page).getByLabel('Lý do').fill('e2e expire');
  await confirmWith(page, 'Chuyển trạng thái');
  await expect(line).toContainText('Hết hạn');

  await line.getByRole('button', { name: `Thao tác với ${CODE}` }).click();
  await page.getByRole('menuitem', { name: 'Xóa code' }).click();
  await confirmWith(page, 'Xóa');
  await expect(line).toHaveCount(0);

  await page.goto('/admin/import');
  await pick(page, page, 'Game', GAME);
  await page.getByLabel('Các code').fill(`QI${TS}A | Gems x10 | 2027-01-01\nQI${TS}B | Mora x5\nbad code here`);
  await page.getByRole('button', { name: 'Xem trước' }).click();
  await expect(row(page, `QI${TS}A`)).toContainText('Mới');
  await expect(row(page, 'bad code here')).toContainText('Lỗi');
  await page.getByRole('button', { name: 'Lưu tất cả' }).click();
  await toast(page, 'Đã thêm 2 code.');
  await expect(row(page, `QI${TS}A`)).toContainText('Đã thêm');

  await page.goto('/admin/links');
  await pick(page, page, 'Game', GAME);
  await page.getByRole('button', { name: 'Thêm link' }).first().click();
  const add = page.getByRole('dialog', { name: 'Thêm link' });
  await add.getByLabel('Nhãn').fill('E2E source');
  await add.getByRole('textbox', { name: /^Đường dẫn/ }).fill('https://example.com/codes');
  await add.getByRole('button', { name: 'Thêm link' }).click();
  await expect(page.getByRole('link', { name: /E2E source/ })).toBeVisible();
  await page.getByRole('button', { name: 'Đã xem' }).first().click();
  await expect(page.getByText(/Đã xem vừa xong/)).toBeVisible();
});

test('admin: review queue shows a pending code and approves it', async ({ page, request }) => {
  // only ever our own code: the queue also holds real ones waiting for the owner. Made through the
  // admin API, because public submissions are limited to a few per hour (public.spec covers the form)
  const code = `E2EREV${TS}`;
  const headers = await apiLogin(request);
  const games = (await (await request.get(`/admin-api/games?q=${SLUG}`)).json()) as { items: { id: string }[] };
  const added = await request.post('/admin-api/codes', { headers, data: { gameId: games.items[0]!.id, code, status: 'pending' } });
  expect(added.ok(), await added.text()).toBe(true);
  await login(page);
  await page.goto('/admin/review');
  await expect(page.getByRole('radio', { name: /Chờ duyệt/ })).toBeChecked();
  // the queue is paged; our code is the newest, so follow the pager if it is not on this page
  const line = row(page, code);
  const next = page.getByRole('button', { name: 'Đến trang tiếp theo' });
  await expect(async () => {
    if (!(await line.count()) && (await next.count()) && (await next.isEnabled())) await next.click();
    await expect(line).toBeVisible({ timeout: 1000 });
  }).toPass();
  await line.getByRole('button', { name: `Đăng ${code}` }).click();
  await confirmWith(page, 'Duyệt');
  await toast(page, 'Đã chuyển sang');
  await expect(line).toHaveCount(0);
  await apiLogin(page.request);
  const saved = (await (await page.request.get(`/admin-api/codes?q=${code}`)).json()) as { items: { status: string }[] };
  expect(saved.items.map((c) => c.status)).toEqual(['announced']);
});

test('admin: ads master switch and placement form (owner only)', async ({ page }) => {
  await login(page);
  await page.goto('/admin/ads');
  const master = page.getByRole('switch', { name: 'Công tắc quảng cáo toàn trang' });
  const wasOn = (await master.getAttribute('aria-checked')) === 'true';
  await master.click();
  await expect(page.getByText(wasOn ? 'Quảng cáo đang tắt' : 'Quảng cáo đang bật')).toBeVisible();
  await master.click();
  await expect(page.getByText(wasOn ? 'Quảng cáo đang bật' : 'Quảng cáo đang tắt')).toBeVisible();

  await page.getByRole('button', { name: 'Thêm vị trí' }).click();
  const dialog = page.getByRole('dialog', { name: 'Thêm vị trí quảng cáo' });
  await pick(page, dialog, 'Vị trí', /^trending-mid/);
  await pick(page, dialog, 'Ngôn ngữ', 'English');
  await dialog.getByLabel('Mã đơn vị quảng cáo (data-ad-slot)').fill('9876543210');
  await dialog.getByRole('button', { name: 'Thêm vị trí' }).click();
  await toast(page, 'Đã thêm vị trí.');
  await expect(row(page, 'trending-mid')).toContainText('Đơn vị 9876543210');
  await row(page, 'trending-mid').getByRole('button', { name: 'Thao tác với trending-mid' }).click();
  await page.getByRole('menuitem', { name: 'Xóa vị trí' }).click();
  await confirmWith(page, 'Xóa');
  await expect(row(page, 'trending-mid')).toHaveCount(0);
});

test('admin: workers view shows a live worker and can run a maintenance job', async ({ page }) => {
  await login(page);
  await page.goto('/admin/workers');
  await expect(page.getByText(/Tiến trình nền đang chạy/)).toBeVisible({ timeout: 90_000 });
  await expect(row(page, 'scheduler-tick')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hàng tác vụ' })).toBeVisible();
  await row(page, 'cleanup').getByRole('button', { name: 'Chạy cleanup ngay' }).click();
  await toast(page, 'Đã xếp lịch chạy cleanup.');
});

test('admin: sources list, save a source and open its run history', async ({ page }) => {
  await login(page);
  await page.goto('/admin/sources');
  await expect(page.getByRole('heading', { name: 'Nguồn đồng bộ', level: 1 })).toBeVisible();
  // a source cannot be deleted, so there is one e2e source: created once, edited on later runs
  const NAME = 'E2E manual source';
  const source = row(page, NAME);
  await expect(page.getByText(/\d+ \S+ \d+ nguồn/)).toBeVisible();
  const exists = (await source.count()) > 0;
  if (exists) {
    await source.getByRole('button', { name: `Thao tác với ${NAME}` }).click();
    await page.getByRole('menuitem', { name: 'Sửa nguồn' }).click();
  } else await page.getByRole('button', { name: 'Thêm nguồn' }).click();
  const dialog = page.getByRole('dialog', { name: exists ? `Sửa nguồn ${NAME}` : 'Thêm nguồn' });
  if (!exists) {
    await pick(page, dialog, 'Loại nguồn', /^Nhập tay/);
    await dialog.getByLabel('Tên nguồn').fill(NAME);
  }
  await dialog.getByLabel('Lọc game').fill(SLUG);
  await dialog.getByLabel(GAME).check();
  await dialog.getByRole('button', { name: exists ? 'Lưu nguồn' : 'Tạo nguồn' }).click();
  await toast(page, exists ? 'Đã lưu nguồn.' : 'Đã tạo nguồn.');
  await expect(source).toContainText(GAME);
  await expect(source).toContainText('Chưa chạy');
  await source.getByRole('button', { name: `Thao tác với ${NAME}` }).click();
  await page.getByRole('menuitem', { name: 'Lịch sử chạy và lỗi' }).click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Nguồn này chưa chạy lần nào.' })).toBeVisible();
});

test('admin: add a platform, use it on a game, and see it refuse deletion while used', async ({ page }) => {
  await login(page);
  await page.goto('/admin/taxonomy');
  await page.getByRole('button', { name: 'Thêm nền tảng' }).click();
  const dialog = page.getByRole('dialog', { name: 'Thêm nền tảng' });
  await dialog.getByLabel('Slug').fill(`e2e-vr-${TS}`);
  await dialog.getByLabel('Tên tiếng Việt').fill(`VR ${TS}`);
  await dialog.getByLabel('Tên tiếng Anh').fill(`VR ${TS}`);
  await dialog.getByRole('button', { name: 'Lưu' }).click();
  await toast(page, 'Đã thêm nền tảng.');

  await openGame(page);
  await page.getByLabel(`VR ${TS}`).check();
  await page.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await toast(page, 'Đã lưu thay đổi.');

  await page.goto('/admin/taxonomy');
  await page.getByRole('button', { name: `Thao tác với e2e-vr-${TS}` }).click();
  await page.getByRole('menuitem', { name: 'Xóa nền tảng' }).click();
  await confirmWith(page, 'Xóa');
  await expect(page.getByText(/Không xóa được/).first()).toBeVisible();
  await expect(row(page, `e2e-vr-${TS}`)).toBeVisible();
});

test('admin: the sidebar covers the whole page height, expanded, collapsed and as a phone drawer', async ({ page }) => {
  await login(page);
  // `next dev` puts its badge over the bottom of the sidebar, where the collapse button is
  await page.addStyleTag({ content: 'nextjs-portal { display: none; }' });
  const sidebar = page.getByTestId('admin-sidebar');
  const logout = sidebar.getByRole('button', { name: 'Đăng xuất' });
  for (const state of ['expanded', 'collapsed']) {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    const box = await sidebar.boundingBox();
    // boundingBox is relative to the viewport: top + height is where the column ends on the page
    const scrollY = await page.evaluate(() => scrollY);
    expect(box!.y + scrollY, state).toBeLessThanOrEqual(0.5);
    expect(box!.y + scrollY + box!.height, state).toBeGreaterThanOrEqual(docHeight - 1);
    // the panel stays in view at the bottom of a long page
    await expect(logout).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    if (state === 'expanded') await page.getByRole('button', { name: /^Thu gọn/ }).click();
  }
  await page.getByRole('button', { name: /^Mở rộng/ }).click();

  await page.setViewportSize({ width: 390, height: 700 });
  await page.getByRole('button', { name: 'Mở menu' }).click();
  const drawer = page.getByTestId('admin-drawer');
  await expect(drawer).toBeVisible();
  // the drawer slides in: measure once it has settled
  await expect.poll(async () => (await drawer.boundingBox())?.y).toBe(0);
  expect((await drawer.boundingBox())!.height).toBeGreaterThanOrEqual(700);
  await expect(drawer.getByRole('button', { name: 'Đăng xuất' })).toBeInViewport();
});
