# 06. Admin: game, nơi lấy code, nền tảng và thể loại, ảnh bìa

## 1. Mục tiêu và phạm vi

**Mục tiêu:** quản lý game chạy trên FastAPI:
- danh sách và lọc game;
- tạo và sửa game (thông tin chung, nội dung vi/en, nền tảng và thể loại, hiển thị, ảnh bìa);
- đăng, về nháp, lưu trữ;
- link "Nơi lấy code" của từng game;
- danh mục nền tảng và thể loại.

**Trong phạm vi:**
- `src/features/admin/games/*`;
- `taxonomy/*`;
- adapter `src/shared/api/admin/{games,links,taxonomy,media}.ts`.

**Ngoài phạm vi:**
- trang "Nơi lấy code" chung mọi game: tuỳ câu hỏi Q2. Nếu giữ, cần BE thêm `GET /admin/links`, xem [BE 08](../../../backend/docs/plans/08-small-api-additions.md).
- panel kênh và tín hiệu của game: file 09.

## 2. Luồng end-to-end

1. **Danh sách game**
   - `games/games-page.tsx` gọi `listAdminGames({page, pageSize:20, q, status, ecosystem, sort:'slug'})`.
   - Request `GET /admin-api/games?page=1&pageSize=20&q=genshin&status=published&ecosystem=mobile&sort=slug`.
   - Backend `games/api/router/admin_games.py` đọc bảng `games`, `game_translations`, đếm `giftcodes`.
   - Kết quả là `PageResponse_GameListItemResponse_`.
2. **Tạo game**
   - `games/new-game-page.tsx` + `game-form.tsx`. Nếu có ảnh bìa:
     - gọi `uploadMedia(file, altVi, altEn)`: `POST /admin-api/media` multipart (`file, altVi, altEn`);
     - backend `media/api/router/uploads.py` lưu vào R2 hoặc `MEDIA_LOCAL_DIR`, ghi `media_assets`;
     - trả `{id, key, url}`.
   - Sau đó gọi `createGame(body)`: `POST /games` với `CreateGameRequest`, nhận `201 AdminGameResponse`.
   - Nếu tick "Đăng ngay" thì gọi `publishGame(id)`: `POST /games/{id}/actions/publish`.
   - Backend ghi outbox với tag `games`, `home`, `sitemap`, `game:<slug>`, rồi trang công khai làm mới.
3. **Sửa game**
   - `edit-game-page.tsx` gọi `getAdminGame(id)`: `GET /games/{id}` trả `AdminGameResponse`, đã gồm `links[]`.
   - `game-form.tsx` lưu bằng `updateGame(id, body)`: `PATCH /games/{id}`.
   - Lỗi `slug_taken`, `translation_required`, `validation_failed` hiện qua `errorText`.
4. **Đổi trạng thái game**: `game-status-actions.tsx` gọi `setGameStatus(id, to)`:
   - `published` → `POST /games/{id}/actions/publish`;
   - `draft` → `.../actions/unpublish`;
   - `archived` → `.../actions/archive`.
   - Trả `AdminGameResponse`.
5. **Nơi lấy code của một game** (`games/game-links.tsx`, nằm trong trang sửa game và trang `/admin/links`)
   - Đọc: `listLinks(gameId)` gọi `GET /games/{gameId}/links` (Page, lấy `items`).
   - Thêm: `addLink(gameId, {label, url, kind, sort})` gọi `POST /games/{gameId}/links`.
   - Bật/tắt: `updateLink(gameId, linkId, {enabled})` gọi `PATCH /games/{gameId}/links/{linkId}`. **URL cần `gameId`**, khác bản cũ `/links/{id}`.
   - "Đã xem": `markLinkChecked(gameId, linkId)` gọi `POST /games/{gameId}/links/{linkId}/actions/mark-checked`, cập nhật `lastCheckedAt`.
   - Xoá: `deleteLink(gameId, linkId)` gọi `DELETE /games/{gameId}/links/{linkId}`, trả 204.
   - Bảng `game_code_links`.
6. **Nền tảng, thể loại** `taxonomy/taxonomy-page.tsx`
   - `getTaxonomy()` gọi song song `GET /platforms?pageSize=100` và `GET /categories?pageSize=100`, rồi ghép thành `{platforms, categories}`.
   - Thêm hoặc đổi tên: `saveTerm(kind, slug, {vi, en})` gọi `PUT /{platforms|categories}/{slug}` với body `{"names":{"vi":"Điện thoại","en":"Mobile"}}`.
   - Xoá: `deleteTerm(kind, slug)` gọi `DELETE /{kind}/{slug}`. Khi đang được dùng, backend trả `409 in_use` với `fields.games="3"`.
   - Bảng `platforms`, `categories`, `game_platforms`, `game_categories`. Outbox gửi tag `games`.

## 3. Bảng ánh xạ

### 3.1 `GameListItemResponse` → `GameRow`

| Cũ (`GameItem`) | Backend | Kiểu |
| --- | --- | --- |
| id, slug, status, ecosystem, locales | giống | |
| name_en | name (theo locale ưu tiên en, có thể null) | string \| null |
| is_trending, ads_enabled | isTrending, adsEnabled | boolean |
| content_updated_at | contentUpdatedAt | string \| null |
| active_codes, pending_codes (chuỗi) | activeCodes, pendingCodes | integer |
| icon_url, developer, accent_color, catalog_managed | iconUrl, developer, accentColor, catalogManaged | |

Sort của backend chỉ có `slug | -slug | -contentUpdatedAt | -popularity`. Bảng game dùng `slug` mặc định và cho đổi sang "Cập nhật gần nhất" (`-contentUpdatedAt`).

### 3.2 `AdminGameResponse` → `GameDetailView` (form)

| Cũ (`GameDetail`) | Backend |
| --- | --- |
| official_redeem_url, official_url | officialRedeemUrl, officialUrl |
| codes_case_sensitive, code_pattern, auto_publish_official, unknown_after_days | codesCaseSensitive, codePattern, autoPublishOfficial, unknownAfterDays |
| is_trending, ads_enabled, accent_color, icon_url, release_date, catalog_managed | isTrending, adsEnabled, accentColor, iconUrl, releaseDate, catalogManaged |
| platforms, categories (slug[]) | platformSlugs, categorySlugs |
| translations[] snake_case (`alt_names, redeem_instructions, seo_title...`) | `AdminTranslationResponse` camelCase (`altNames, redeemInstructions, seoTitle, seoDescription, tagline, guide, faq, description, name, locale`) |
| links[] (`last_checked_at`) | `LinkResponse` (`lastCheckedAt, sort`) |
| cover `{url, altVi, altEn}` | `CoverResponse {mediaId, url, altVi, altEn}` |
| store | `AdminStoreResponse` cùng 4 khoá |
| (mới) | bannerUrl, screenshots[], publishedAt, contentUpdatedAt, publisher, developer |

Body gửi đi (`gameBody` ở `game-form-body.ts`) **đã** là camelCase và khớp `CreateGameRequest`/`UpdateGameRequest`: `translations: {vi: {...}, en: {...}}`, `platformSlugs`, `categorySlugs`, `store`, `coverMediaId`. Phải kiểm lại tên `platformSlugs`/`categorySlugs` trong `gameBody`; bản cũ có thể gửi `platforms`.

### 3.3 Term

`TermResponse {id, slug, names: {vi, en}}`: giống kiểu `Term` cũ. Body ghi đổi từ `{vi, en}` thành `{names: {vi, en}}`.

## 4. File tạo và sửa

| File | Việc |
| --- | --- |
| `src/shared/api/admin/games.ts` | thêm:<br>• kiểu `GameRow`, `GameDetailView`;<br>• `listAdminGames`, `getAdminGame`, `createGame`, `updateGame`, `setGameStatus`;<br>• hàm thuần `toGameRow`, `toGameDetail` |
| `src/shared/api/admin/links.ts` | **mới**: `listLinks`, `addLink`, `updateLink`, `markLinkChecked`, `deleteLink` (đều nhận `gameId`) |
| `src/shared/api/admin/taxonomy.ts` | **mới**: `getTaxonomy`, `saveTerm`, `deleteTerm` |
| `src/shared/api/admin/media.ts` | **mới**: `uploadMedia(file, altVi, altEn)` |
| `games/games-page.tsx`, `games-table.tsx` | dùng `GameRow`, phân trang `page` |
| `games/edit-game-page.tsx`, `new-game-page.tsx`, `game-form.tsx`, `game-*-card.tsx` | dùng `GameDetailView` (camelCase); gỡ `admin()`/`adminUpload()` |
| `games/game-form-body.ts` | kiểm và sửa tên `platformSlugs`, `categorySlugs` |
| `games/game-status-actions.tsx` | `setGameStatus` |
| `games/game-links.tsx` | dùng `links.ts`; `l.lastCheckedAt` |
| `games/links-page.tsx` | giữ: chọn game rồi hiện `GameLinks` (không cần API mới) |
| `taxonomy/taxonomy-page.tsx`, `term-card.tsx`, `term-dialog.tsx` | dùng `taxonomy.ts` |

## 5. Các bước

1. `feat(admin): games list on /api/v1/admin/games`.
2. `feat(admin): create, edit and publish games with the camelCase form`: games.ts, media.ts, form files, status actions.
3. `feat(admin): code links nested under their game`: links.ts, game-links, links-page.
4. `feat(admin): platforms and categories as two term lists`: taxonomy.ts, taxonomy/*.

## 6. Kiểm thử

**Unit:**
- `src/shared/api/admin/games.spec.ts`:
  - `toGameDetail` với fixture `admin-game.json` cho ra `translations.vi.altNames`;
  - `toGameRow.activeCodes` là number.
- `games/game-form-body.spec.ts` (có sẵn): thêm ca "body có platformSlugs và categorySlugs".

**E2E** `e2e/admin.spec.ts`:
- "create, publish and unpublish a game" (có sẵn):
  - tạo game `e2e-${ts}`, đăng, rồi mở `/vi/games/e2e-${ts}/codes` thì có 200;
  - về nháp thì trong 10 giây trang công khai trả 404.
- "edit a game and upload a cover image, visible on the public page" (có sẵn): ảnh `e2e/fixtures/cover.png`, rồi kiểm `img[src*="/media/"]` trên trang công khai. Cần `MEDIA_LOCAL_DIR` ở backend.
- "add a platform, use it on a game, and see it refuse deletion while used" (có sẵn): thông báo "đang có 1 game sử dụng".
- Ca link trong "code CRUD..." (đã sửa theo dialog mới): thêm link qua hộp thoại, bấm "Đã xem" thì thấy "Đã xem vừa xong".

```bash
E2E_BASE_URL=http://localhost:3020 npx playwright test e2e/admin.spec.ts -g "game|platform|link"
```

**Kiểm DB:** `select status, published_at from games where slug like 'e2e-%' order by id desc limit 1;`

## 7. Hoàn thành khi

- [x] Không còn `/games/${id}/status`, `/links/`, `/taxonomy` cũ trong `src/features/admin`.
- [ ] Bốn ca e2e xanh.
- [ ] Ảnh bìa tải lên hiện trên trang công khai.
- [ ] Trang sửa game ở 1440 và 1920, sáng và tối, đúng khung SettingsSection.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Game do catalog quản lý** (`catalogManaged: true`) bị `catalog import` ghi đè khi chạy lại. Banner trên trang sửa đã báo, giữ nguyên.
- **Bộ chọn game 100+ mục:** xem file 05 mục 3.5.
- **Q2:** trang "Nơi lấy code" chung mọi game. Kế hoạch giữ bản hiện tại (chọn game rồi xem link), không cần API mới. Nếu owner muốn danh sách "link lâu chưa xem" xuyên game, làm BE 08 mục 2.2.
- **Hoàn tác:** commit mới đảo file của bước.
