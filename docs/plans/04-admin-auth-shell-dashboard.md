# 04. Admin: đăng nhập, khung trang, tổng quan

## 1. Mục tiêu và phạm vi

**Mục tiêu:** owner và editor đăng nhập bằng tài khoản FastAPI. Sidebar có số chờ duyệt. Trang Tổng quan hiện số liệu thật từ một lần gọi `GET /api/v1/admin/dashboard`, cộng `dashboard/series` và `analytics`.

**Trong phạm vi:**
- `auth/login-form.tsx`;
- `shell/admin-shell.tsx`, `shell/side-nav.tsx`, `shell/top-bar.tsx`;
- `dashboard/*`;
- adapter mới `src/shared/api/admin/{auth,dashboard}.ts`.

**Ngoài phạm vi:** màn hình Cảnh báo (file 09). Ô "Cảnh báo mở" chỉ thêm số và link ở bước này.

## 2. Luồng end-to-end

1. **Đăng nhập**
   - Form `src/features/admin/auth/login-form.tsx` gọi `login({email, password, totp})` trong `shared/api/admin/auth.ts`.
   - Request: `POST /admin-api/auth/login` (rewrite tới `/api/v1/admin/auth/login`), body `{"email":"owner@example.com","password":"...","totp":null}`.
   - Backend `admin/api/router/auth.py` kiểm bảng `admin_users` (khoá sau nhiều lần sai), tạo dòng `admin_sessions`, đặt cookie `gc_admin` (httpOnly, path `/`), trả `{"csrfToken":"...","role":"owner"}`.
   - Frontend `setCsrf(csrfToken)` rồi chuyển tới `/admin`.
   - Lỗi có thể gặp: `invalid_credentials` (401), `account_locked`, `totp_required`, `rate_limited`.
2. **Mở trang admin bất kỳ**
   - `shell/admin-shell.tsx` gọi `me()`: `GET /admin-api/auth/me` trả `{id,email,role,csrfToken}`, cập nhật `setCsrf`.
   - Gặp 401 thì chuyển tới `/admin/login`.
3. **Đăng xuất**
   - `logout()`: `POST /admin-api/auth/logout` có `x-csrf-token`, trả `204`. Backend xoá phiên trong `admin_sessions` và cookie.
4. **Tổng quan**
   - `dashboard/dashboard-page.tsx` gọi:
     - `getDashboard()`: `GET /admin-api/dashboard`;
     - `getSeries(days)`: `GET /admin-api/dashboard/series?days=14`;
     - `getAnalytics(30)`: `GET /admin-api/analytics?days=30`.
   - Backend `analytics/api/router/dashboard.py` và `analytics.py` đọc:
     - `giftcodes` (đếm theo trạng thái, hàng chờ 20 code);
     - `sources` + `sync_runs` (sức khoẻ nguồn);
     - `feedback_reports` (báo 24 giờ);
     - `code_alerts` (cảnh báo mở);
     - `audit_logs` (10 thao tác gần nhất);
     - `analytics_events` (chuỗi theo ngày).
   - Một lần gọi `/dashboard` đã có hàng chờ duyệt (`reviewQueue`) và danh sách nguồn (`sources`). Vì vậy **bỏ** hai lần gọi riêng `GET /giftcodes?status=PENDING...` ở `review-queue.tsx` và `GET /sources` ở `source-labels.ts`/`source-health.tsx`.
5. **Sidebar** `shell/side-nav.tsx`: dùng cùng `getDashboard()`. Số ở mục "Cần duyệt" bằng `review.pending + review.flagged`.

## 3. Bảng ánh xạ

### 3.1 `DashboardResponse` → `DashboardView` (kiểu mới ở `shared/api/admin/dashboard.ts`)

| Giao diện dùng (file:dòng) | Frontend cũ | Backend | Kiểu |
| --- | --- | --- | --- |
| ô Chờ duyệt (dashboard-page:47) | `review.pendingCodes` | `review.pending` | integer |
| "bị gắn cờ" | `review.flaggedCodes` | `review.flagged` | integer |
| số gửi code | `review.submissions` | `review.submissions` | integer |
| ô Code còn hạn (:48) | `codes.ACTIVE` | `liveCodes` (announced + active + unknown) | integer; dùng `liveCodes`, đúng nghĩa "đang hiện cho người chơi" hơn |
| ô Code mới 24h (:49) | `newCodes24h` | `newCodes24h` | integer |
| ô Nguồn có vấn đề (:50) | `sourceProblems.length` | `failingSources` | integer |
| ô Báo cáo 24h (:51) | `communityReports24h` | `reports24h` (map kind→integer) | cộng mọi khoá trừ `worked` |
| meta tự động | `automationHealth` `healthy\|degraded\|warning` | `automationHealth: string` | backend trả cùng 3 giá trị (`analytics/domain/policies.py`) |
| bảng Cần duyệt | gọi `/giftcodes` riêng | `reviewQueue: AdminCodeResponse[]` (20 dòng, sắp `review`) | lấy 6 dòng đầu |
| Sức khoẻ nguồn | gọi `/sources` riêng | `sources: SourceResponse[]` | `health` `ok\|idle\|failing\|paused\|stale` |
| Hoạt động gần đây | `recentRuns[]` | **không có**. Dựng từ `sources[].lastRun` (sắp `startedAt` giảm, lấy 8) | xem câu hỏi Q3 |
| (mới) nhật ký admin | | `recentActivity: ActivityResponse[]` `{id, action, entityType, entityId, adminEmail, createdAt}` | tab thứ hai của panel Hoạt động |
| (mới) ô Cảnh báo mở | | `openAlerts` | integer, link `/admin/alerts` (file 09) |
| | | `syncRuns24h` map `succeeded/failed` | dùng ở hint của ô Nguồn |

Ví dụ:
```json
{"games":{"published":42,"draft":3},"codes":{"pending":6,"active":38,"expired":120},"liveCodes":41,"newCodes24h":8,
 "review":{"pending":6,"flagged":3,"submissions":2},"reports24h":{"expired":7,"worked":21,"invalid":3},
 "automationHealth":"warning","failingSources":1,"openAlerts":2,"syncRuns24h":{"succeeded":70,"failed":2},
 "reviewQueue":[{"id":"812","code":"GENSHINGIFT","gameName":"Genshin Impact","status":"pending","rewards":[...], "discoveredAt":"...", "...":"..."}],
 "sources":[{"id":"3","name":"hoyo-codes (seriaati)","health":"ok","lastRun":{"status":"succeeded","codesNew":1,"startedAt":"..."}, "games":[{"id":"1","name":"Genshin Impact","slug":"genshin-impact"}]}],
 "recentActivity":[{"id":"55","action":"code.approve","entityType":"giftcode","entityId":"812","adminEmail":"owner@example.com","createdAt":"..."}]}
```

### 3.2 Series và analytics

- `SeriesDayResponse` khớp hẳn `DashboardSeriesDay` (`date, codesNew, codesExpired, copies, searches, redeemClicks`).
- `AnalyticsResponse`: các trường giống tên, nhưng **số là integer** (`copies, redeems, n, codes, bad, active`). Bỏ `Number()` ở `top-lists.tsx`.

## 4. File tạo và sửa

| File | Việc |
| --- | --- |
| `src/shared/api/admin/auth.ts` | **mới**: `login(body)`, `me()`, `logout()` dùng `adminApi`, `unwrap` |
| `src/shared/api/admin/dashboard.ts` | **mới**: kiểu `DashboardView`, `SourceRow`, `RunRow`; `getDashboard()`, `getSeries(days)`, `getAnalytics(days)`; hàm thuần `toDashboardView(r: Schemas['DashboardResponse'])` và `recentRuns(sources)` |
| `src/features/admin/auth/login-form.tsx` | gọi `login` |
| `src/features/admin/shell/admin-shell.tsx`, `top-bar.tsx`, `side-nav.tsx` | gọi `me`, `logout`, `getDashboard` qua `useAdminQuery` |
| `src/features/admin/dashboard/dashboard-page.tsx` | dùng `DashboardView`; thêm ô Cảnh báo mở (6 ô, lưới `xl:grid-cols-6` hoặc gộp ô Báo cáo vào hint) |
| `dashboard/review-queue.tsx` | nhận `rows` từ props (không tự gọi API); nút duyệt dùng hàm của file 05 |
| `dashboard/source-health.tsx`, `source-labels.ts` | nhận `sources` từ props |
| `dashboard/recent-activity.tsx` | 2 tab ("Đồng bộ", "Thao tác") qua `SegmentedControl` |
| `dashboard/codes-chart.tsx`, `top-lists.tsx` | gọi `getSeries`, `getAnalytics` |
| `src/shared/api/contracts/admin.ts` | xoá `DashboardOverview`, `Analytics`, `Me` cũ khi không còn chỗ dùng |

## 5. Các bước

1. `feat(admin): sign in, session and sign out against FastAPI`: auth.ts + login-form + shell.
2. `feat(admin): dashboard reads one /dashboard response`: dashboard.ts + dashboard/* + side-nav.
3. `feat(admin): integer analytics on the usage section`: top-lists, codes-chart.

## 6. Kiểm thử

**Unit:** `src/shared/api/admin/dashboard.spec.ts`, dùng fixture `__fixtures__/dashboard.json` chụp từ API local:
- `toDashboardView` cộng `reports24h` trừ `worked`;
- `recentRuns` sắp giảm dần theo `startedAt`, bỏ nguồn chưa chạy (`lastRun: null`), tối đa 8.

**E2E** `e2e/admin.spec.ts`:
- Ca "admin login: guard, wrong password, success, sidebar" có sẵn phải xanh:
  - *given* chưa đăng nhập; *when* mở `/admin`; *then* bị chuyển tới `/admin/login`;
  - sai mật khẩu thì thấy "Email, mật khẩu hoặc mã xác thực chưa đúng.";
  - đúng thì thấy heading "Tổng quan".
- **Ca mới** "dashboard numbers match the API": đăng nhập, `const api = await page.request.get('/admin-api/dashboard')`, rồi so ô "Chờ duyệt" với `api.review.pending` và ô "Code còn hạn" với `api.liveCodes`.

```bash
E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... E2E_BASE_URL=http://localhost:3020 npx playwright test e2e/admin.spec.ts -g "login|dashboard"
```
Mật khẩu thử lấy từ biến môi trường do file 10 tạo, không ghi vào repo.

## 7. Hoàn thành khi

- [x] Đăng nhập, tải lại trang vẫn còn phiên, đăng xuất về trang login.
- [x] Network của trang Tổng quan chỉ có 3 request API: `dashboard`, `dashboard/series`, `analytics`. Không còn `/giftcodes` hay `/sources`.
- [x] Số trên các ô bằng số trong `GET /admin-api/dashboard`.
- [x] Ảnh chụp 1440 và 1920, sáng và tối, không vỡ bố cục.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Cookie qua rewrite:** Next chuyển tiếp `Set-Cookie` từ FastAPI. Trên máy local `COOKIE_SECURE=false`, production `true` + HTTPS. Nếu cookie không đặt được, kiểm `domain` trong cookie (phải trống).
- **Q3 ở index:** panel Hoạt động hiện cả hai tab cho tới khi owner chọn.
- **Hoàn tác:** commit mới đảo từng file.
