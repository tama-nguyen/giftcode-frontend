# 09. Admin: màn hình mới cho tính năng backend đã có

## 1. Mục tiêu và phạm vi

Backend đã có ba nhóm API chưa có giao diện. Mục tiêu là thêm ba màn hình:

1. **Cảnh báo** (`/admin/alerts`): "có thể có code mới". Tín hiệu đổi (App Store ra bản mới, game Roblox cập nhật, wiki sửa trang, tin mới) thì backend tạo `code_alerts`. Người duyệt mở link, chép code bằng Nhập nhanh, rồi đánh dấu xong.
2. **Kênh và tín hiệu của game**: panel trong trang sửa game. Nó cho biết game đăng code ở đâu, và tín hiệu nào đang theo dõi, lần kiểm cuối, lỗi.
3. **Người dùng** (`/admin/users`, chỉ owner): tạo editor, đổi vai trò, khoá và mở khoá.

**Ngoài phạm vi:** gộp code trùng và gắn vật phẩm cho phần thưởng (`/codes/{id}/actions/merge`, `/codes/{id}/rewards/{rid}`, `/games/{id}/items`). Ghi ở mục 8 để làm đợt sau.

## 2. Luồng end-to-end

### 2.1 Cảnh báo
1. Job `check-signals` chạy mỗi 5 phút:
   - đọc tín hiệu đến hạn trong bảng `game_signals` (App Store `itunes.apple.com/lookup`, Roblox universe `updated`, wiki revision, news feed);
   - khi giá trị đổi thì tạo hoặc gộp (trong 6 giờ) dòng `code_alerts` có `status=open`.
2. Sidebar có mục mới "Cảnh báo", số lấy từ `getDashboard().openAlerts` (file 04).
3. `src/features/admin/alerts/alerts-page.tsx` gọi `listAlerts({status:'open', page})`: `GET /admin-api/code-alerts?status=open&page=1&pageSize=20` trả Page của `AlertResponse`.
4. Mỗi dòng hiện: game (icon + tên), `kind` (nhãn tiếng Việt), `summary`, `changes[]` (trước → sau), thời điểm, link `link`. Có hai nút:
   - **Mở trang nguồn**: mở `link` ở tab mới.
   - **Nhập code**: chuyển tới `/admin/import?game=<gameId>&alert=<id>`. Trang Nhập nhanh đọc `game` từ URL để chọn sẵn.
5. Menu "…" có:
   - "Đã xử lý": `resolveAlert(id, 'done')` gọi `POST /code-alerts/{id}/actions/resolve {"status":"done"}`;
   - "Bỏ qua": cùng route với `"dismissed"`.
   - Nếu đã xử lý trước đó, backend trả `409 already_resolved`.
6. Sau khi nhập nhanh thành công và URL có `alert`, trang Nhập nhanh hỏi "Đánh dấu cảnh báo đã xử lý?" rồi gọi `resolveAlert`.
7. Bộ lọc `SegmentedControl`: Đang mở / Đã xử lý / Bỏ qua.

### 2.2 Kênh và tín hiệu của game
1. `games/edit-game-page.tsx` thêm `SettingsSection` "Kênh đăng code và tín hiệu", gọi `getGameChannels(gameId)`: `GET /games/{id}/code-channels` trả `{channels:[...], signals:[...]}`.
2. Dữ liệu từ bảng `game_code_channels` (nhập từ `data/catalog/code-channels/<slug>.json`) và `game_signals`.
3. Kênh hiện bằng List: nền tảng, link, vùng, chính/phụ, `access` (`public_page`, `login_required`…).
4. Tín hiệu hiện bằng List:
   - `kind`, chu kỳ, `lastCheckedAt`, `lastTitle` / `lastLink`;
   - `consecutiveFailures` và `lastError` (badge lỗi);
   - `nextRunAt`.
5. Chỉ đọc: kênh do catalog quản lý, muốn sửa thì sửa file JSON rồi `catalog import`.

### 2.3 Người dùng
1. `src/features/admin/users/users-page.tsx` (chỉ owner; editor thấy màn hình khoá như Quảng cáo) gọi `listUsers()`: `GET /users` trả Page của `AdminUserResponse {id, email, role, disabled, hasTotp, lockedUntil, createdAt}`.
2. **Thêm người**: hộp thoại gọi `createUser({email, password, role})`: `POST /users`.
   - Lỗi có thể gặp: `duplicate_email` (409), `validation_failed` (mật khẩu ngắn).
   - Bảng `admin_users`, có ghi `audit_logs`.
3. **Đổi vai trò**: `updateUserRole(id, role)` gọi `PATCH /users/{id} {"role":"editor"}`. Tự đổi chính mình thì backend trả `cannot_modify_self`.
4. **Khoá / mở**: `disableUser(id)` hoặc `enableUser(id)` gọi `POST /users/{id}/actions/disable|enable`. Khoá xong thì phiên của người đó hết hạn.

## 3. Bảng ánh xạ

| Màn hình | Trường giao diện | Backend | Kiểu |
| --- | --- | --- | --- |
| Cảnh báo | game | gameId, gameSlug, gameName | gameName có thể null |
| | loại | kind (`app_store_update`, `roblox_game_update`, `wiki_revision`, `news_feed`) | string, có nhãn ở `labels.ts: SIGNAL_KIND` |
| | tóm tắt | summary | string |
| | thay đổi | changes `{[k]: string}[]` | hiện "khoá: giá trị" |
| | link | link | string \| null |
| | trạng thái | status `open\|done\|dismissed` | |
| | thời gian | createdAt, updatedAt, resolvedAt | string \| null |
| Kênh | | `ChannelResponse {id, platform, url, region, isPrimary, access, notes}` | |
| Tín hiệu | | `SignalResponse {id, kind, enabled, intervalMinutes, lastCheckedAt, nextRunAt, lastTitle, lastLink, lastError, consecutiveFailures}` | |
| Người dùng | | `AdminUserResponse` | role `owner\|editor` |

Ví dụ `AlertResponse`:
```json
{"id":"17","gameId":"1","gameSlug":"genshin-impact","gameName":"Genshin Impact","kind":"app_store_update",
 "summary":"App Store: phiên bản 6.3.0","changes":[{"version":"6.2.0 → 6.3.0"}],"link":"https://apps.apple.com/app/id1517783697",
 "status":"open","createdAt":"2026-12-23T02:00:00Z","updatedAt":"2026-12-23T02:00:00Z","resolvedAt":null}
```

## 4. File tạo và sửa

| File | Việc |
| --- | --- |
| `src/shared/api/admin/alerts.ts` | **mới**: `listAlerts`, `resolveAlert`, `getGameChannels`; kiểu `AlertRow`, `ChannelRow`, `SignalRow` |
| `src/shared/api/admin/users.ts` | **mới**: `listUsers`, `createUser`, `updateUserRole`, `disableUser`, `enableUser` |
| `src/app/admin/(panel)/alerts/page.tsx` | **mới**, render `AlertsPage` |
| `src/app/admin/(panel)/users/page.tsx` | **mới**, render `UsersPage` |
| `src/features/admin/alerts/alerts-page.tsx` | **mới**: PageHeader, FilterBar (SegmentedControl), Collection + Table (cột Game, Loại, Tóm tắt, Lúc, RowActions) |
| `src/features/admin/games/game-channels.tsx` | **mới**: hai List trong Panel |
| `src/features/admin/games/edit-game-page.tsx` | thêm `SettingsSection` dùng `GameChannels` |
| `src/features/admin/import/import-page.tsx` | đọc `?game=` và `?alert=`; hỏi đánh dấu xong |
| `src/features/admin/users/users-page.tsx`, `user-dialog.tsx` | **mới** |
| `src/features/admin/shell/nav.ts` | thêm mục "Cảnh báo" (nhóm Nội dung, sau "Cần duyệt", có số) và "Người dùng" (nhóm Vận hành, chỉ owner) |
| `src/features/admin/labels.ts` | `SIGNAL_KIND`, `ALERT_STATUS`, `CHANNEL_ACCESS` |

## 5. Các bước

1. `feat(admin): code alerts page with resolve and quick-import handoff`.
2. `feat(admin): code channels and signals panel on the game page`.
3. `feat(admin): owner manages admin users`.

## 6. Kiểm thử

**Unit:** `alerts.spec.ts`: dựng query `status=open`; `resolveAlert` gửi đúng body.

**E2E** (mới, trong `e2e/admin.spec.ts`):
- "alerts: resolve one"
  - *given* đã có một cảnh báo mở. Cách tạo: lệnh `uv run giftcode seed-demo` sinh sẵn, hoặc dòng SQL trong `e2e/setup` (file 10).
  - *when* bấm "Đã xử lý";
  - *then* dòng biến khỏi tab "Đang mở", và số ở sidebar giảm 1.
- "alerts: import handoff": bấm "Nhập code", URL có `/admin/import?game=`, ô Game đã chọn đúng game.
- "game page shows channels and signals": trang sửa `genshin-impact` có mục "Kênh đăng code và tín hiệu", với ít nhất một tín hiệu `app_store_update`.
- "owner creates an editor, editor cannot see Users":
  - owner tạo `editor-${ts}@example.test`, đăng xuất;
  - đăng nhập bằng tài khoản editor, mở `/admin/users` thì thấy màn hình khoá.

```bash
E2E_BASE_URL=http://localhost:3020 npx playwright test e2e/admin.spec.ts -g "alerts|channels|editor"
```

## 7. Hoàn thành khi

- [ ] Ba màn hình có ảnh chụp 1440 và 1920, sáng và tối, theo khung PageHeader/PageSections như các trang khác.
- [ ] Bốn ca e2e xanh.
- [ ] `astryx doctor --built src` đạt; lint `astryx-first` không có file mới trong danh sách miễn.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Cảnh báo có thể nhiều** khi 100 game đều có tín hiệu App Store. Backend đã gộp trong 6 giờ. Nếu vẫn nhiều, thêm bộ lọc theo game, sau đó mới tới tier.
- **Q4:** làm màn hình Người dùng đợt này hay để sau? Kế hoạch để bước 3 cuối cùng, bỏ được.
- **Việc sau:**
  - gộp code trùng (`POST /codes/{id}/actions/merge {mergeId}`) trong hộp sửa code;
  - gắn vật phẩm cho phần thưởng (`GET /games/{id}/items`, `PATCH /codes/{id}/rewards/{rid} {itemId}`).
