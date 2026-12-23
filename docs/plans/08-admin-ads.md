# 08. Admin: quảng cáo

## 1. Mục tiêu và phạm vi

**Mục tiêu:** owner bật/tắt quảng cáo toàn trang, quản lý vị trí quảng cáo, game tài trợ và link tiếp thị liên kết trên FastAPI. Trang công khai đổi theo trong vài phút.

**Trong phạm vi:** `src/features/admin/ads/*`, adapter `src/shared/api/admin/ads.ts`.

**Ngoài phạm vi:** đọc quảng cáo phía công khai (`getAds`, đã làm ở file 02). Lịch `startsAt/endsAt`: hiện chỉ trong hộp thêm, ở dạng tuỳ chọn.

## 2. Luồng end-to-end

1. **Mở trang**
   - `ads/ads-page.tsx` gọi `getAdsOverview()`: `GET /admin-api/ads`. Chỉ owner; editor nhận 403 `owner_only`, và trang đã có màn hình khoá cho editor.
   - Backend `ads/api/router/overview.py` đọc `settings` (khoá `ads_enabled`), `ad_placements`, `sponsored_listings`, `affiliate_links`.
2. **Công tắc tổng**
   - Gọi `setAdsEnabled(true)`: `PATCH /ad-settings {"adsEnabled":true}` trả `{adsEnabled}`.
   - Outbox gửi tag `ads`, Next làm mới. Lần tải sau, `getAds(pageType)` trả `enabled:true` và script AdSense chỉ nạp khi người chơi đã đồng ý cookie.
3. **Thêm vị trí**
   - `placement-dialog.tsx` gọi `createPlacement(body)`: `POST /ad-placements`.
   - Body ví dụ: `{"slotKey":"game-mid","pageType":"game_detail","locale":null,"provider":"adsense","config":{"slotId":"1234567890"},"enabled":false}`. Nhận `201 PlacementResponse`.
4. **Bật/tắt vị trí**: `togglePlacement(id, enabled)` gọi `PATCH /ad-placements/{id} {"enabled":true}`.
5. **Xoá vị trí**: `deletePlacement(id)` gọi `DELETE /ad-placements/{id}` (204).
6. **Game tài trợ**
   - `partner-card.tsx` gọi `createSponsored({gameId, label, enabled})`: `POST /sponsored-listings`.
   - Bật/tắt: `PATCH /sponsored-listings/{id} {"enabled":bool}`.
   - Xoá: `DELETE /sponsored-listings/{id}`.
7. **Link tiếp thị liên kết**
   - Thêm: `createAffiliate({gameId|null, label, url, enabled})` gọi `POST /affiliate-links`.
   - Bật/tắt: `PATCH /affiliate-links/{id}`.
   - Xoá: `DELETE /affiliate-links/{id}`.

## 3. Bảng ánh xạ

| Cũ | Backend | Ghi chú |
| --- | --- | --- |
| `GET /ads` → `adsEnabled, placements, sponsored, affiliates` | `GET /ads` → `AdsOverviewResponse` cùng khoá | |
| placement `slot_key, page_type, locale, provider, config, enabled` | `slotKey, pageType, locale, provider, config, enabled, startsAt, endsAt` | camelCase |
| sponsored `game_id, slug, label, enabled` | `gameId, slug, label, enabled, startsAt, endsAt` | |
| affiliate `game_id, label, url, enabled` | `gameId (null), label, url, enabled, startsAt, endsAt` | |
| `PUT /ads/enabled {enabled}` | `PATCH /ad-settings {adsEnabled}` | |
| `POST /ads/placements` | `POST /ad-placements` | |
| `POST /ads/sponsored` | `POST /sponsored-listings` | |
| `POST /ads/affiliates` | `POST /affiliate-links` | |
| `PATCH /ads/toggle/{kind}/{id} {enabled}` | `PATCH /{ad-placements\|sponsored-listings\|affiliate-links}/{id} {enabled}` | placement dùng `UpdatePlacementRequest`, hai loại còn lại dùng `ToggleRequest` |
| `DELETE /ads/{kind}/{id}`, `/ads/placements/{id}` | `DELETE /{resource}/{id}` | |
| `pageType` | enum `home, game_list, game_detail, latest, trending` | khớp `ads/ad-slots.ts` |
| `provider` | enum `adsense, sponsored, affiliate, custom` | `PROVIDER` ở labels thêm `custom` |

## 4. File tạo và sửa

| File | Việc |
| --- | --- |
| `src/shared/api/admin/ads.ts` | **mới**:<br>• kiểu `AdsView`, `PlacementRow`, `SponsoredRow`, `AffiliateRow`;<br>• `getAdsOverview`, `setAdsEnabled`;<br>• `createPlacement`, `togglePlacement`, `deletePlacement`;<br>• `createSponsored`, `createAffiliate`, `togglePartner(kind, id, enabled)`, `deletePartner(kind, id)`;<br>• `const RESOURCE = { placements: 'ad-placements', sponsored: 'sponsored-listings', affiliates: 'affiliate-links' }` |
| `ads/ads-page.tsx` | dùng `ads.ts`; bỏ `admin()` |
| `ads/placements-card.tsx` | `p.slotKey`, `p.pageType` |
| `ads/partner-card.tsx` | `s.gameId`, `a.gameId` |
| `ads/placement-dialog.tsx` | `createPlacement` |
| `labels.ts` | `PROVIDER.custom` |

## 5. Các bước

1. `feat(admin): ads settings, placements and partners on the new ad routes`.

## 6. Kiểm thử

**Unit:** `ads.spec.ts`:
- `togglePartner('sponsored', '5', true)` gọi đúng `PATCH /api/v1/admin/sponsored-listings/5` (dùng mock `fetch`).

**E2E** "ads master switch and placement form (owner only)" (có sẵn):
- *given* owner;
- *when* bật công tắc và thêm vị trí `e2e-${ts}` loại AdSense `slotId=1234567890`;
- *then* bảng có dòng đó.
- Sau đó gọi `page.request.get('/vi/games/genshin-impact/codes')`, chấp nhận cookie, rồi trong 60 giây thấy phần tử `[data-ad-slot]`.
- Ca này tương ứng ca "ads: shown after consent..." ở `public.spec.ts`.

```bash
E2E_BASE_URL=http://localhost:3020 npx playwright test -g "ads"
```

## 7. Hoàn thành khi

- [x] Không còn đường dẫn `/ads/` cũ trong `src/features/admin/ads`.
- [ ] Hai ca e2e quảng cáo xanh.
- [ ] Editor mở trang Quảng cáo thấy màn hình khoá, không có request 403 nào hiện lỗi đỏ.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Quảng cáo không được đặt giữa danh sách code còn hạn** (quy tắc trang công khai). Backend không kiểm điều này; vị trí `game-mid` phải nằm sau danh sách, việc này phía render công khai đã làm.
- **Hoàn tác:** commit mới đảo file.
