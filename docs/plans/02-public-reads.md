# 02. Trang công khai đọc dữ liệu từ FastAPI

## 1. Mục tiêu và phạm vi

**Mục tiêu:** mọi trang công khai (`/vi`, `/en`, games, game, codes, latest, trending, search, submit, sitemap, OG image, RSS) hiển thị dữ liệu thật từ `GET /api/v1/public/*`. Không đổi giao diện.

**Trong phạm vi:** `src/shared/api/public/catalog.ts`, `src/shared/api/contracts/public.ts`, `src/features/latest/model/query.ts`, `src/app/[locale]/games/[slug]/codes/page.tsx` (đếm theo `facets`), các chỗ so sánh trạng thái viết hoa ở `src/features/site/code-row.tsx` và `src/lib/i18n.ts`.

**Ngoài phạm vi:** ghi dữ liệu (file 03), quảng cáo phía admin (file 08).

## 2. Luồng end-to-end

Mọi hàm trong `catalog.ts` giữ tên và kiểu trả về cho trang. Chỉ phần thân đổi.

1. **Trang chủ** `src/app/[locale]/page.tsx`
   - Gọi `getHome(l)`, `getAllGames(l)`, `getAds('home', l)`.
   - Request: `GET /api/v1/public/home?locale=vi`, `GET /api/v1/public/games?locale=vi&sort=-popularity&page=1&pageSize=100` (lặp trang), `GET /api/v1/public/ads?pageType=home&locale=vi`.
   - Backend: `games/api/router/public_pages.py` (`/home`), `games/api/router/public_games.py`, `ads/api/router/public.py`. Bảng `games`, `game_translations`, `giftcodes`, `giftcode_rewards`, `ad_placements`, `settings`.
   - Cache tag: `home, latest, ads` và `games`. Admin đăng code → outbox gửi tag `home`, `latest`, `game:<slug>` → trang chủ có code mới ở lần tải sau.
2. **Trang code của một game** `src/app/[locale]/games/[slug]/codes/page.tsx`
   - `getGame(slug, l)` gọi song song ba request:
     - `GET /games/{slug}?locale=vi`;
     - `GET /games/{slug}/codes?locale=vi&status=live&sort=-publishedAt&page=1&pageSize=100`, lặp trang khi `total > 100`;
     - `GET /games/{slug}/codes?locale=vi&status=expired&sort=-publishedAt&page=1&pageSize=20`.
   - Ghép thành `PublicGameDetail` có `codes.live` và `codes.expired` như trang đang dùng. Tag `game:<slug>` cho cả ba.
   - `listCodes(...)` cho tab, tìm kiếm và phân trang gọi `GET /games/{slug}/codes?status=&sort=&q=&page=&pageSize=`.
   - Số đếm tab lấy từ `facets.status` (`{all, live, expired}`) của chính lần gọi đó. Bỏ hai lần gọi `pageSize: 1` ở dòng 87 của trang.
3. **Trang trung tâm** `src/app/[locale]/games/[slug]/page.tsx`
   - `getAllGames`, `resolveSlug`. Request `GET /games/{slug}/resolve` trả `{kind: "found"|"redirect"|"missing", slug: string|null}`.
4. **Mới nhất** `src/app/[locale]/latest/page.tsx` và `latest/feed.xml/route.ts`
   - `getLatest(l)` gọi `GET /codes?locale=vi&status=live&sort=-publishedAt&page=1&pageSize=50`. Backend **không có** `/latest`.
   - `searchCodes(l, q)` gọi `GET /codes?...` với `page/pageSize`.
5. **Thịnh hành** `src/app/[locale]/trending/page.tsx`
   - `getTrending(l)` gọi `GET /games?locale=vi&trending=true&sort=-popularity&page=1&pageSize=24`. Backend **không có** `/trending`.
6. **Tìm kiếm** `src/app/[locale]/search/page.tsx`
   - `searchCodes` như mục 4; `getGames(l, {q, sort:'popular', limit})` gọi `GET /games?q=&sort=-popularity&pageSize=`.
7. **Sitemap** `src/app/sitemap.ts`: `GET /sitemap` trả `{lastModified, games:[{slug,lastModified,locales}]}`. Dạng giống hệt hiện tại.
8. **Ảnh OG** `src/app/og/game/[locale]/[slug]/route.tsx`: dùng `getGame`. Chỉ cần thẻ game và `codes.live.length`, nên dùng `liveCount` từ `stats` để khỏi tải danh sách code (thêm hàm `getGameCard`).
9. **Danh mục lọc**: `getTaxonomy` gọi `GET /taxonomy?locale=vi` trả `{platforms:[{slug,name}], categories:[{slug,name}]}`. Dạng giống hiện tại.

## 3. Bảng ánh xạ dữ liệu

### 3.1 Tham số

| Frontend | Backend | Ghi chú |
| --- | --- | --- |
| `limit`, `offset` | `page = offset/limit + 1`, `pageSize = limit` | `pageSize ≤ 100` |
| games `sort=popular` | `sort=-popularity` | khác: `-updatedAt`, `name` |
| codes `sort=newest` | `sort=-publishedAt` | |
| codes `sort=expiring` | `sort=expiresAt` | |
| codes `status=live\|expired\|all` | giống | |
| codes `rewardCategory` | giống | đã có ở backend |
| ads `pageType` (`home, game_list, game_detail, latest, trending`) | giống (enum) | đã đối chiếu |

### 3.2 Thẻ game: `GameCardResponse` → `PublicGameCard`

| Frontend (`contracts/public.ts`) | Backend | Kiểu |
| --- | --- | --- |
| slug, name, ecosystem | giống | string |
| coverUrl, coverAlt, iconUrl, developer, accentColor | giống | string \| null |
| platforms | giống | string[] |
| activeCodeCount | giống | integer |
| contentUpdatedAt | giống | string (ISO) |
| isTrending | giống | boolean |
| categories | `CategoryResponse[]` `{slug,name}` | giống |
| (chưa có) | `bannerUrl`, `newestCodeAt` | thêm vào `PublicGameCard` là optional, chưa dùng |

### 3.3 Code: `CodeResponse` → `PublicCode`, `SearchCode`, `LatestItem`

| Frontend | Backend | Ghi chú |
| --- | --- | --- |
| id, code, regionScope, platformScope, serverScope | giống | string |
| status `ANNOUNCED…` | `announced\|active\|unknown\|expired` (public chỉ trả 4 giá trị này) | `PUBLIC_STATUS = z.enum(['announced','active','unknown','expired'])` |
| rewards `PublicReward[]` | `RewardResponse[]`: `itemName, quantity\|null, description\|null, category\|null, iconUrl\|null, itemKey\|null, rarity\|null` | khớp, thêm optional `rarity` |
| minRequirements, publishedAt, expiresAt, lastVerifiedAt | giống | string \| null |
| sources `{label,url,reliability}` | `CodeSourceResponse` giống | |
| feedback `{worked,failed}` | `FeedbackCounts` giống | integer |
| `SearchCode.gameSlug, gameName` | `gameSlug, gameName` | có sẵn trong `CodeResponse` |
| `LatestItem.rewards: string \| null` | `rewards: RewardResponse[]` | đổi `LatestItem` thành `SearchCode` (cùng nguồn) và sửa chỗ dùng ở `latest/feed.xml/route.ts`: chuỗi `rewards.map(r => r.quantity ? `${r.itemName} ×${r.quantity}` : r.itemName).join(', ')` |
| (chưa có) | `redeemUrl` | thêm optional, dùng sau cho nút "Nhập code" |

Ví dụ `CodePageResponse` (rút từ schema):

```json
{"items":[{"id":"812","code":"GENSHINGIFT","status":"active","gameSlug":"genshin-impact","gameName":"Genshin Impact",
  "rewards":[{"itemName":"Primogem","quantity":60,"description":null,"category":"premium_currency","iconUrl":null,"itemKey":"primogem","rarity":null}],
  "regionScope":"global","platformScope":"all","serverScope":"all","minRequirements":null,
  "publishedAt":"2026-12-20T03:00:00Z","expiresAt":null,"lastVerifiedAt":"2026-12-22T10:00:00Z",
  "redeemUrl":"https://genshin.hoyoverse.com/en/gift?code=GENSHINGIFT","sources":[{"label":"hoyo-codes","url":null,"reliability":"community"}],
  "feedback":{"worked":12,"failed":1}}],
 "page":1,"pageSize":20,"total":38,
 "facets":{"status":{"all":120,"live":38,"expired":82},"rewardCategories":{"premium_currency":30,"material":11}}}
```

### 3.4 Chi tiết game: `GameDetailResponse` → `PublicGameDetail`

Mọi trường của `PublicGameDetail` đều có trong `GameDetailResponse` với cùng tên, **trừ `codes`**: ghép từ hai lần gọi `/codes` ở mục 2.2. `stats` giống (`liveCount, expiringSoonCount, newestPublishedAt, lastVerifiedAt, topRewards[{itemName,total,codes}]`). `availableLocales` là `string[]` ở backend, cần lọc qua `isLocale`.

### 3.5 Trang chủ: `HomeResponse` → `HomeData`

`trending`, `popular`, `newGames` là `GameCardResponse[]`, `categories` là `CategoryResponse[]`: giống. `latest` là `CodeResponse[]`, đổi kiểu `HomeData.latest` sang `SearchCode[]`, rồi sửa chỗ dùng.

## 4. File sửa

| File | Việc |
| --- | --- |
| `src/shared/api/contracts/public.ts` | `PUBLIC_STATUS` viết thường. Thêm optional `bannerUrl`, `newestCodeAt`, `redeemUrl`, `rarity`. Kiểu trường lấy từ `Schemas['GameCardResponse']` nếu trùng hẳn |
| `src/shared/api/public/catalog.ts` | Viết lại thân các hàm:<br>• `getHome`, `getGames(l, {q, sort, page, pageSize, platform, category, hasLive, trending})`, `getAllGames` (pageSize 100);<br>• `getGame` (3 request), `getGameCard(slug,l)` (mới, cho OG);<br>• `resolveSlug`, `getTaxonomy`;<br>• `getLatest` (dựa trên `/codes`), `getTrending` (dựa trên `/games?trending=true`);<br>• `getSitemap`, `getAds`;<br>• `searchCodes(l, {q, status, sort: 'newest'\|'expiring', gameSlug, rewardCategory, page, pageSize})` trả `CodePage` (có `facets`);<br>• `listCodes` gọi `searchCodes` theo game (`/games/{slug}/codes`).<br>Thêm `const SORT = { newest: '-publishedAt', expiring: 'expiresAt' } as const`. |
| `src/features/latest/model/query.ts` | `latestApiQuery` trả `{page, pageSize}` thay `limit/offset` |
| `src/app/[locale]/latest/page.tsx` | lời gọi `searchCodes(..., {status:'live', sort:'expiring', pageSize: EXPIRING_CARDS*2})` |
| `src/app/[locale]/search/page.tsx` | `getGames(locale, { q, sort: 'popular', pageSize: GAME_MATCHES })` |
| `src/app/[locale]/games/[slug]/codes/page.tsx` | lấy đếm tab từ `res.facets.status`; bỏ hàm đếm bằng `pageSize: 1` |
| `src/app/[locale]/latest/feed.xml/route.ts` | dựng chuỗi phần thưởng từ mảng |
| `src/app/og/game/[locale]/[slug]/route.tsx` | dùng `getGameCard` + `stats.liveCount` |
| `src/features/site/code-row.tsx`, `src/lib/i18n.ts`, `src/features/game/model/code-view.ts` | so sánh trạng thái viết thường |

## 5. Các bước

1. `feat(public): read home, games and taxonomy from /api/v1/public`: catalog (`getHome, getGames, getAllGames, getTaxonomy, getSitemap, resolveSlug, getAds`) + `contracts/public.ts`.
2. `feat(public): game page codes come from /games/{slug}/codes`: `getGame`, `listCodes`, codes page dùng `facets`, OG route.
3. `feat(public): latest, trending and search on the new code list`: `getLatest`, `getTrending`, `searchCodes`, `latest/model/query.ts`, feed.
4. `refactor(public): lower-case public code status`: code-row, i18n, code-view.

## 6. Kiểm thử

**Unit (vitest)** `src/shared/api/public/catalog.spec.ts`, `fetch` giả trả fixture JSON lấy từ API thật, lưu ở `src/shared/api/public/__fixtures__/*.json` (chụp bằng `curl` từ stack local, file 10):
- "getAllGames dừng đúng khi total=230, pageSize=100": gọi 3 trang, không trùng slug.
- "getGame ghép codes.live và codes.expired từ hai request, cùng tag game:<slug>".
- "getGame lặp trang khi live total > 100".
- "searchCodes đổi sort newest thành -publishedAt và offset 40/limit 20 thành page=3".
- "getLatest trả SearchCode[] có rewards là mảng".
- `src/features/latest/model/query.spec.ts`: `latestApiQuery` trả page/pageSize.

**E2E** `e2e/public.spec.ts` (đã có 11 ca), chạy desktop và Pixel 7 với stack thật:
- *Given* catalog đã import và `seed-demo` đã chạy; *when* mở `/vi`; *then* thấy ít nhất một thẻ game và một code mới.
- *Given* game `genshin-impact` có code còn hạn; *when* mở `/vi/games/genshin-impact/codes`; *then* code đầu tiên hiện mà không phải cuộn ở 375×667 (ca có sẵn).
- Ca "expired tab pages by 20" và "status tab, sort, search in URL" phải xanh mà không sửa test.

```bash
npm test
E2E_BASE_URL=http://localhost:3020 npx playwright test e2e/public.spec.ts
```

## 7. Hoàn thành khi

- [ ] `grep -rn "/v1/public\|limit=\|offset=" src/shared/api/public` không còn kết quả.
- [ ] `/vi`, `/en/games/genshin-impact/codes`, `/vi/latest`, `/vi/trending`, `/vi/search?q=primo`, `/sitemap.xml`, `/vi/latest/feed.xml` trả 200 với dữ liệu từ FastAPI (xem log uvicorn có request tương ứng).
- [ ] `e2e/public.spec.ts` xanh cả desktop và mobile.
- [ ] Ảnh chụp 375 và 1440 của trang chủ và trang code game giống trước (chỉ dữ liệu khác).

## 8. Rủi ro, hoàn tác, câu hỏi

- **Trang game cần 3 request.** Chạy `Promise.all`, cùng tag, ISR vẫn giữ. Nếu chậm, backend có thể thêm `include=codes` sau (không làm bây giờ).
- **Trạng thái viết thường** phải đổi cùng lúc ở mọi chỗ so sánh; `npm run typecheck` sẽ bắt vì `PublicStatus` là union.
- **Hoàn tác:** commit mới đảo `catalog.ts`. Không reset.
- **Câu hỏi:** không có câu hỏi riêng.
