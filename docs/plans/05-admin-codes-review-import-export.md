# 05. Admin: danh sách code, duyệt, sửa, tạo, nhập nhanh, xuất CSV

## 1. Mục tiêu và phạm vi

**Mục tiêu:** việc hằng ngày của người duyệt chạy trên FastAPI:
- lọc và phân trang code;
- duyệt hoặc từ chối;
- đổi trạng thái một hoặc nhiều code, xoá;
- sửa code, tạo code;
- nhập nhanh nhiều dòng;
- xuất CSV.

**Trong phạm vi:** `src/features/admin/codes/*`, `import/*`, `shared/game-select.tsx`, adapter mới `src/shared/api/admin/codes.ts` và `games.ts` (phần chọn game).

**Ngoài phạm vi:**
- gộp code trùng (`actions/merge`) và gắn vật phẩm cho phần thưởng (`rewards/{rid}`): để file 09 hoặc sau;
- lọc CSV theo bộ lọc: cần [BE 08](../../../backend/docs/plans/08-small-api-additions.md).

## 2. Luồng end-to-end

1. **Lọc danh sách code**
   - Người duyệt chọn game, trạng thái và gõ tìm ở `codes/code-filters.tsx`. Bộ lọc nằm trên URL (`?q=&game=&status=&sort=&review=1&page=`).
   - `code-list.tsx` gọi `listAdminCodes({page, pageSize:20, q, gameId, status:[...], needsReview, sort})`.
   - Request `GET /admin-api/codes?page=2&pageSize=20&gameId=1&status=pending&status=announced&q=GENSHIN&sort=-discoveredAt`. Tham số `status` lặp lại, vì backend nhận mảng.
   - Backend `codes/api/router/admin_codes.py` → `services/queries/list_codes.py` đọc bảng `giftcodes`, `giftcode_rewards`, `games`, rồi trả `PageResponse_AdminCodeResponse_`.
2. **Hàng duyệt** `codes/review-page.tsx`
   - Tab "Chờ duyệt": `status=pending&sort=review`.
   - Tab "Cần xem lại": `needsReview=true&sort=review`.
   - Số trên tab lấy từ `getDashboard().review` (file 04).
3. **Duyệt một code**
   - Nút ✓ trong `code-table.tsx` gọi `approveCode(id, {verified:false, reason})`.
   - Request `POST /admin-api/codes/812/actions/approve`, body `{"verified":false,"reason":"Đã kiểm tra thủ công"}`.
   - Backend đặt `announced` (khi `verified=true` thì `active`):
     - ghi `giftcode_status_history`;
     - ghi `audit_logs`;
     - thêm `outbox_events` với tag `game:<slug>`, `home`, `latest`.
   - Worker relay gửi `POST {PUBLIC_WEB_URL}/api/revalidate`. Trang game công khai có code mới trong khoảng 1 phút.
4. **Từ chối**: nút ✗ gọi `rejectCode(id, reason)`, request `POST /codes/{id}/actions/reject {"reason":"..."}`, code chuyển sang `rejected`.
5. **Đổi trạng thái tuỳ ý** (menu "…" có 7 trạng thái): `setCodeStatus(id, status, reason)` gọi `POST /codes/{id}/actions/set-status {"status":"expired","reason":"..."}`. Bước chuyển không hợp lệ trả `422 transition_not_allowed`.
6. **Đổi trạng thái nhiều code**: thanh chọn gọi `bulkSetStatus(ids, status, reason)`, request `POST /codes/actions/bulk-set-status`. Kết quả `{"results":[{"id","ok","error"}]}`; báo thành công và thất bại như hiện tại.
7. **Xoá**: `deleteCodes(ids)`, request `POST /codes/actions/bulk-delete {"ids":[...]}`, trả `{"deleted":n}`. Xoá một code cũng dùng đường này cho gọn.
8. **Sửa code**
   - `edit-code-dialog.tsx` mở bằng `getCode(id)`: `GET /codes/{id}` trả `AdminCodeDetailResponse`, có `history`, `sources`, `feedback`.
   - Lưu bằng `updateCode(id, body)`: `PATCH /codes/{id}`.
9. **Tạo code**: `new-code-dialog.tsx` gọi `createCode(body)`, request `POST /codes`, trả `201` và chi tiết code.
10. **Nhập nhanh** `import/import-page.tsx`
    - "Xem trước" gọi `quickImport({gameId, text, status, sourceUrl, commit:false})`.
    - "Lưu tất cả" gọi lại với `commit:true`.
    - Request `POST /codes/actions/quick-import`, trả `{"committed":bool,"results":[{line,code,state,error,id,existingId}]}`.
    - Backend `services/imports/quick_import.py` ghi `giftcodes`, `giftcode_rewards`, `giftcode_sources`, `outbox_events`.
11. **Xuất CSV** (chỉ owner)
    - Nút ở `codes-page.tsx` trỏ thẳng `href="/admin-api/codes/export"`. Cookie đi kèm, backend trả `text/csv` với `content-disposition: attachment; filename="giftcodes.csv"`.
    - Hiện xuất **mọi** code, không theo bộ lọc.

## 3. Bảng ánh xạ

### 3.1 Tham số danh sách

| Frontend (`Filters`) | Backend | Ghi chú |
| --- | --- | --- |
| `q` | `q` (≤80 ký tự) | |
| `gameId` | `gameId` (chuỗi số) | |
| `status` (một giá trị hoặc `all`) | `status` (mảng, lặp tham số) | `all` thì không gửi |
| `review: true` | `needsReview=true` | |
| `sort: newest` | `-discoveredAt` | |
| `sort: expiring` | `expiresAt` | |
| `sort: review` | `review` | |
| `offset/LIMIT` | `page`, `pageSize=20` | |

### 3.2 `AdminCodeResponse` → `CodeRow` (kiểu giao diện mới, thay `CodeItem`)

| Giao diện dùng | Cũ (`CodeItem`) | Backend | Kiểu |
| --- | --- | --- | --- |
| id | id | id | string |
| game | game_id, game_slug | gameId, gameSlug, **gameName** | string; gameName có thể null |
| mã | code_raw | code | string |
| trạng thái | status `PENDING` | status `pending` | `CodeStatus` |
| phạm vi | region_scope, platform_scope, server_scope | regionScope, platformScope, serverScope | string |
| hạn | expires_at | expiresAt | string \| null |
| phát hiện | discovered_at | discoveredAt | string \| null |
| đăng | published_at | publishedAt | string \| null |
| xác minh | last_verified_at | lastVerifiedAt | string \| null |
| tin cậy | confidence_score (số hoặc chuỗi) | confidenceScore | number 0–100 |
| cần xem | needs_review | needsReview | boolean |
| phần thưởng | rewards (chuỗi) | rewards `AdminRewardResponse[]` (`id, itemName, quantity, descriptions{vi,en}, category, itemId, itemKey, iconUrl, rarity`) | hiển thị bằng `rewardText(r)` (mới, ở `codes/rewards.ts`) |
| số nguồn | source_count (chuỗi) | sourceCount | integer |
| (mới) | | minRequirements, adminNotes | string \| null |

### 3.3 `AdminCodeDetailResponse` → `CodeDetailView`

| Giao diện | Cũ | Backend |
| --- | --- | --- |
| sources[] | `{id, source_url, seen_at, source_name, reliability}` | `SightingResponse {id, sourceId, sourceName, sourceUrl, reliability, seenAt}` |
| history[] | `{id, from_status, to_status, reason, created_at}` | `StatusHistoryResponse {id, fromStatus, toStatus, reason (không null), actorType, createdAt}` |
| feedback | `[{kind, n: "3"}]` | `{"expired":3,"worked":12}` (map) |

### 3.4 Body ghi

| Thao tác | Cũ | Mới |
| --- | --- | --- |
| tạo | `{gameId, code, status:'PENDING', rewards:[{itemName,quantity,descriptions}], expiresAt, regionScope, sourceUrl}` | `CreateCodeRequest` cùng tên camelCase; `status` thuộc `pending\|announced\|active` |
| sửa | `PATCH /giftcodes/{id}` | `PATCH /codes/{id}` `UpdateCodeRequest` (`adminNotes, expiresAt, minRequirements, platformScope, regionScope, rewards, serverScope`) |
| đổi trạng thái | `POST /giftcodes/{id}/status {to, reason}` | `POST /codes/{id}/actions/set-status {status, reason}` |
| đổi nhiều | `{ids, to, reason}` → `BulkResult[]` | `{ids, status, reason}` → `{results: BulkResult[]}` |
| xoá | `POST /giftcodes/delete {ids}` | `POST /codes/actions/bulk-delete {ids}` → `{deleted}` |
| nhập nhanh | `POST /giftcodes/quick-import` | `POST /codes/actions/quick-import` `{gameId, text, status, sourceUrl, commit}` |

Ví dụ kết quả nhập nhanh:

```json
{"committed":false,"results":[
 {"line":1,"code":"SPRING2027","state":"new","error":null,"id":null,"existingId":null},
 {"line":2,"code":"WELCOMEBACK","state":"duplicate","error":null,"id":null,"existingId":"640"},
 {"line":3,"code":"","state":"invalid","error":"invalid code: ...","id":null,"existingId":null}]}
```

### 3.5 Chọn game (`shared/game-select.tsx`)

Hiện gọi `/games?limit=200`, nhưng backend giới hạn `pageSize ≤ 100`. Đổi `useGames()` thành tải lần lượt các trang (`pageSize=100`, sắp `slug`) và nhớ trong module, vì catalog chỉ khoảng 100 game. Gõ tìm vẫn lọc phía máy. Nếu catalog vượt 300 game thì chuyển sang tìm phía server (`q`).

## 4. File tạo và sửa

| File | Việc |
| --- | --- |
| `src/shared/api/admin/codes.ts` | **mới**:<br>• kiểu `CodeRow`, `CodeDetailView`, `CodeFilters`;<br>• hàm `listAdminCodes`, `getCode`, `createCode`, `updateCode`, `approveCode`, `rejectCode`, `setCodeStatus`, `bulkSetStatus`, `deleteCodes`, `quickImport`;<br>• hàm thuần `toCodeRow`, `toCodeDetail`;<br>• hằng `CODES_EXPORT_HREF = '/admin-api/codes/export'` |
| `src/shared/api/admin/games.ts` | **mới** (phần đầu): `listAllGamesForPicker()` |
| `codes/code-filters.tsx` | giá trị sort mới; `status` vẫn một lựa chọn trong UI |
| `codes/code-list.tsx` | `useAdminQuery(['codes', filters, page], ...)`, phân trang `page` |
| `codes/code-table.tsx` | dùng `CodeRow`; ✓ gọi `approveCode`, ✗ gọi `rejectCode` (hiện đang dùng setStatus) |
| `codes/use-code-actions.ts` | dùng các hàm mới; kiểu tham số `{id, code}` |
| `codes/edit-code-dialog.tsx`, `new-code-dialog.tsx`, `code-form-fields.tsx` | dùng `CodeDetailView`, body mới |
| `codes/review-page.tsx` | query hai tab như mục 2.2 |
| `codes/codes-page.tsx` | `href={CODES_EXPORT_HREF}` |
| `codes/rewards.ts` | `START_STATUSES` viết thường; thêm `rewardText(r: AdminReward)` |
| `import/import-page.tsx`, `import-results.tsx` | gọi `quickImport`; kiểu `ImportLine` từ schema |
| `shared/game-select.tsx` | dùng `listAllGamesForPicker` |
| `src/shared/api/contracts/admin.ts` | xoá `CodeItem`, `CodeDetail`, `BulkResult`, `ImportResult` cũ |

## 5. Các bước

1. `feat(admin): codes list and filters on /api/v1/admin/codes`: codes.ts (list), games.ts (picker), code-filters, code-list, code-table, game-select.
2. `feat(admin): approve, reject, status and delete through code actions`: use-code-actions, code-table, review-page.
3. `feat(admin): edit and create codes with reward objects`: edit/new dialogs, rewards.ts.
4. `feat(admin): quick import and CSV export on the new routes`: import/*, codes-page.

## 6. Kiểm thử

**Unit:**
- `src/shared/api/admin/codes.spec.ts`:
  - `toCodeRow` từ fixture `admin-codes.json` (chụp từ API local): `confidenceScore` là number, `rewards` là mảng;
  - dựng query lặp `status=pending&status=announced`;
  - sort `newest` → `-discoveredAt`.
- `codes/rewards.spec.ts`: `rewardText({itemName:'Primogem', quantity:60})` → `"Primogem ×60"`.

**E2E** `e2e/admin.spec.ts`:
- "code CRUD, bulk change, quick import, code links" (có sẵn):
  - tạo code `E2E${ts}` thì thấy trong danh sách;
  - chọn 2 code rồi "Đã hết hạn", toast báo 2 code;
  - nhập nhanh 3 dòng (1 mới, 1 trùng, 1 sai): kết quả đúng 3 trạng thái, sau "Lưu tất cả" dòng mới thành "Đã thêm".
- "review queue shows pending codes and approves one" (đã sửa theo giao diện mới): duyệt một code thì nó rời bảng.
- **Ca mới** "approved code appears on the public page":
  - *given* code `E2E${ts}` ở trạng thái `pending` của `genshin-impact`;
  - *when* bấm ✓;
  - *then* trong 10 giây (`expect.poll` trên `page.request.get('/vi/games/genshin-impact/codes')`) HTML có `E2E${ts}`.
  - Ca này chứng minh outbox → revalidate chạy, nên cần worker đang chạy và `PUBLIC_WEB_URL=http://localhost:3020`.
- **Ca mới** "owner downloads CSV": `const d = await Promise.all([page.waitForEvent('download'), click 'Xuất CSV'])`, file tên `giftcodes.csv`, dòng đầu có `code`.

```bash
E2E_BASE_URL=http://localhost:3020 npx playwright test e2e/admin.spec.ts -g "code|review|CSV"
```

**Kiểm DB sau ca duyệt:** `select to_status, reason from giftcode_status_history order by id desc limit 1;` cho `ANNOUNCED` (DB lưu viết hoa, API trả viết thường).

## 7. Hoàn thành khi

- [x] Không còn chuỗi `/giftcodes` trong `src/`.
- [ ] Bốn ca e2e trên xanh.
- [ ] Duyệt một code thì nó hiện trên trang công khai trong 60 giây, không cần tải lại server.
- [ ] Trang Code ở 1440: 20 dòng, phân trang đúng `total`, không cuộn ngang.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Trạng thái viết thường** là thay đổi rộng: làm cùng commit 1 để typecheck bắt hết.
- **Nút ✓ đổi nghĩa:** trước là "set-status ANNOUNCED", nay là `approve` (vẫn ra `announced`). Thêm lựa chọn "Duyệt và đánh dấu đã xác minh" trong menu "…", gọi `verified:true` để ra `active`.
- **CSV chưa theo bộ lọc:** ghi rõ dưới nút ("Xuất toàn bộ code") cho tới khi BE 08 xong.
- **Hoàn tác:** commit mới đảo các file của từng bước.
