# 01. Nền móng lớp API: kiểu sinh từ OpenAPI, client, rewrite, lỗi, trạng thái

## 1. Mục tiêu và phạm vi

**Mục tiêu:** sau bước này mọi file khác chỉ việc đổi đường dẫn và ánh xạ dữ liệu. Không trang nào đổi giao diện.

**Trong phạm vi:**
- sinh `src/shared/api/generated/schema.d.ts` từ `../backend/openapi.json`;
- client admin có kiểu (`openapi-fetch`) và hàm `get()` công khai có kiểu;
- đổi đích rewrite trong `next.config.ts`, cổng mặc định của `API_URL`;
- đọc lỗi theo dạng mới `{error:{code,message,fields}}`;
- kiểu trạng thái viết thường và hàm đổi trạng thái dùng chung;
- hook `useAdminQuery` thay `useAdmin(path)`.

**Ngoài phạm vi:** đổi từng trang (file 02 tới 09). Các hàm cũ `admin(path)` và `useAdmin(path)` vẫn còn để trang chưa chuyển chạy tiếp; file 11 xoá chúng.

## 2. Luồng end-to-end

### 2.1 Admin đọc dữ liệu (mẫu cho mọi trang admin)
1. Trang admin, ví dụ `src/features/admin/codes/code-list.tsx`, gọi `useAdminQuery(['codes', filter], () => listAdminCodes(filter))`.
2. `listAdminCodes` ở `src/shared/api/admin/codes.ts` gọi `adminApi.GET('/api/v1/admin/codes', { params: { query: { page: 1, pageSize: 20, status: ['pending'] } } })`.
3. Middleware của `adminApi` đổi URL `/api/v1/admin/codes?...` thành `/admin-api/codes?...` (cùng origin), gắn `x-csrf-token` nếu không phải GET, gửi cookie `gc_admin`.
4. Next rewrite `/admin-api/:path*` → `${API_URL}/api/v1/admin/:path*`.
5. FastAPI router `backend/src/giftcode/codes/api/router/admin_codes.py` → use case liệt kê code trong `codes/services/` → bảng `giftcodes`, `giftcode_rewards`, `giftcode_sources`, `games`.
6. Trả `{items, page, pageSize, total}` camelCase. `listAdminCodes` đổi sang kiểu giao diện `CodeRow` rồi trả cho hook.
7. Lỗi: middleware `onResponse` gặp 401 thì chuyển tới `/admin/login`; lỗi khác ném `ApiError(status, body)` và `errorText` đọc `body.error.code`.

### 2.2 Trang công khai đọc dữ liệu (server)
1. `src/app/[locale]/page.tsx` gọi `getHome('vi')` trong `src/shared/api/public/catalog.ts`.
2. `get<'/api/v1/public/home'>('/home', { locale: 'vi' }, ['home','latest','ads'])` gọi `fetch(${API_URL}/api/v1/public/home?locale=vi&_v=5, { headers: {'x-internal-token'}, next: {tags, revalidate} })`.
3. FastAPI `backend/src/giftcode/games/api/router/public_pages.py` → trả `HomeResponse`.
4. `getHome` đổi sang `HomeData` (kiểu giao diện). Khi admin đăng code, outbox của worker gọi `POST /api/revalidate` với tag `home` → Next xoá cache → lần tải sau thấy code mới.

## 3. Bảng ánh xạ chung

| Khái niệm | Frontend hôm nay | Backend | Cách đổi |
| --- | --- | --- | --- |
| Tiền tố admin | `/admin-api/*` → `${api}/admin-api/*` | `/api/v1/admin/*` | rewrite đích thành `${api}/api/v1/admin/:path*` |
| Tiền tố công khai (server) | `${apiUrl}/v1/public` | `/api/v1/public` | đổi trong `public/http.ts` |
| Ghi công khai (trình duyệt) | `/v1/feedback`, `/v1/submissions`, `/v1/events` → `${api}/v1/...` | `/api/v1/public/feedback`, `/submissions`, `/events` | giữ đường dẫn trình duyệt, đổi đích rewrite |
| Cổng API mặc định | `http://localhost:4000` | `4020` | `env.apiUrl` và `next.config.ts` mặc định `http://localhost:4020` |
| Phân trang | `limit`, `offset` → `{total, items}` | `page` (≥1), `pageSize` (1–100) → `{items, page, pageSize, total}` | kiểu `Page<T>` mới, xem dưới |
| Số đếm | chuỗi (`"12"`) | số nguyên | bỏ mọi `Number(x)`/`num(String)` khi đã chuyển |
| Trạng thái code | `PENDING…REJECTED` | `pending, announced, active, unknown, expired, invalid, rejected` | kiểu `CodeStatus` viết thường |
| Lỗi | `{error:"code", message, issues[], retryAt, games}` | `{error:{code, message, fields?}}` | `errorText` mới, xem 4.4 |

Ví dụ lỗi thật từ backend (`core/error_handlers.py`):

```json
{"error": {"code": "validation_failed", "message": "the request is not valid", "fields": {"slug": "String should match pattern ..."}}}
{"error": {"code": "synced_recently", "message": "this source was asked less than 60 minutes ago; try again after 2026-12-23T10:15:00Z", "fields": {"retryAt": "2026-12-23T10:15:00Z"}}}
{"error": {"code": "in_use", "message": "used by 3 game(s)", "fields": {"games": "3"}}}
```

Mã lỗi backend phát ra (đã đọc trong `src/giftcode/**/domain/exceptions.py`): `bad_request, invalid_input, unsafe_url, unauthorized, forbidden, not_found, conflict, rule_violation, rate_limited, unavailable, validation_failed, internal_error, invalid_credentials, not_authenticated, account_locked, totp_required, csrf_token_invalid, owner_only, admin_user_not_found, duplicate_email, cannot_modify_self, challenge_required, invalid_code, interval_too_short, no_adapter, invalid_config, synced_recently, transition_not_allowed, duplicate_code, item_not_in_game, slug_taken, translation_required, in_use, media_disabled, file_too_large, alt_text_required, unsupported_image_type, job_not_runnable, bad_job, already_resolved`.

## 4. File tạo mới và sửa

| File | Việc |
| --- | --- |
| `src/shared/api/generated/schema.d.ts` | **mới**, sinh bằng `npm run api:types`, commit vào repo |
| `scripts/api-types.mjs` | bỏ đoạn "still on the NestJS contract"; giữ `--check` |
| `src/shared/api/types.ts` | **mới**: `export type Schemas = components['schemas']`; `export interface Page<T> { items: T[]; page: number; pageSize: number; total: number }`; `export const CODE_STATUSES = ['pending','announced','active','unknown','expired','invalid','rejected'] as const; export type CodeStatus`; `export const PUBLIC_STATUSES = ['announced','active','unknown','expired'] as const` |
| `src/shared/api/admin/http.ts` | **mới**: `export const adminApi = createClient<paths>({ baseUrl: '' })` + middleware `onRequest` (đổi tiền tố `/api/v1/admin` → `/admin-api`, gắn `x-csrf-token` cho POST/PUT/PATCH/DELETE), `onResponse` (401 → `/admin/login` trừ khi đang ở đó); hàm `unwrap<T>({data, error, response})` ném `ApiError(response.status, error)` khi có lỗi; `adminUploadTo(path, form)` cho multipart |
| `src/shared/api/admin/client.ts` | giữ `setCsrf`, `ApiError`; `admin()` và `adminUpload()` đánh dấu `@deprecated` (xoá ở file 11) |
| `src/shared/api/public/http.ts` | base `${env.apiUrl}/api/v1/public`, `CONTRACT_VERSION = '5'`; chữ ký mới `get<T>(path: string, query: Record<string, string | number | boolean | undefined>, tags: string[], revalidate?)` tự dựng `URLSearchParams`, bỏ giá trị rỗng |
| `src/lib/env.ts` | `apiUrl` mặc định `http://localhost:4020` |
| `next.config.ts` | `api` mặc định `http://localhost:4020`; rewrite: `/admin-api/:path*` → `${api}/api/v1/admin/:path*`; `/v1/feedback` → `${api}/api/v1/public/feedback`; `/v1/submissions` → `${api}/api/v1/public/submissions`; `/v1/events` → `${api}/api/v1/public/events`; `/media/:month/:file` giữ nguyên |
| `src/features/admin/errors.ts` | đọc `body.error.code/message/fields` (xem 4.4) |
| `src/features/admin/hooks.ts` | thêm `useAdminQuery<T>(key: unknown[] \| null, load: () => Promise<T>)` (cùng hành vi chống ghi đè như `useAdmin`, khoá so sánh bằng `JSON.stringify(key)`); giữ `useAdmin` tới file 11 |
| `src/features/admin/labels.ts` | `CODE_STATUS` đổi khoá sang viết thường |
| `docs/FRONTEND.md` mục 5 | ghi lại cách dùng `adminApi`, `get()`, `useAdminQuery` |

### 4.4 `errorText` mới

```ts
type ErrBody = { error?: { code?: string; message?: string; fields?: Record<string, string> | null } };
export function errorText(e: unknown): string {
  if (!(e instanceof ApiError)) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
  const err = (e.body as ErrBody)?.error ?? {};
  const code = err.code ?? '';
  if (code === 'synced_recently') { const at = err.fields?.retryAt; ... }
  if (code === 'in_use') return `Không xóa được: đang có ${err.fields?.games ?? 'một số'} game sử dụng mục này.`;
  if (code === 'validation_failed') { const keys = Object.keys(err.fields ?? {}).map((k) => k.split('.').findLast((p) => FIELD[p])) ... }
  if (code === 'transition_not_allowed') return transitionText(err.message);
  // TEXT[code], WITH_DETAIL dùng err.message
  // rồi theo e.status như cũ
}
```

Thêm vào `TEXT`: `challenge_required`, `invalid_input`, `not_found`, `conflict`, `already_resolved`, `cannot_modify_self`, `duplicate_email`, `admin_user_not_found`, `item_not_in_game`, `invalid_code`, `unavailable`.

## 5. Các bước (mỗi bước một commit)

1. `chore(api): generate types from the FastAPI contract`: chạy `npm run api:types`, sửa `scripts/api-types.mjs`, commit `schema.d.ts`. Đường dẫn: `scripts/api-types.mjs src/shared/api/generated`.
2. `feat(api): typed admin client and shared API types`: `types.ts`, `admin/http.ts`, `hooks.ts` (thêm `useAdminQuery`), test đơn vị.
3. `feat(api): read the FastAPI error envelope`: `errors.ts` + test.
4. `feat(api): point rewrites and the public reader at /api/v1`: `next.config.ts`, `env.ts`, `public/http.ts`. Sau commit này trang công khai sẽ lỗi cho tới khi file 02 xong, nên làm 4 cùng ngày với file 02, hoặc giữ một biến `API_PREFIX` tạm.
5. `refactor(admin): lower-case code status`: `types.ts`, `labels.ts`, `contracts/*` dùng kiểu mới (đi cùng file 05 nếu cần để typecheck xanh).

## 6. Kiểm thử

**Unit (vitest):**
- `src/shared/api/admin/http.spec.ts`
  - "đổi /api/v1/admin/x thành /admin-api/x và giữ query";
  - "gắn x-csrf-token cho PATCH, không gắn cho GET";
  - "unwrap ném ApiError có status và body khi error khác undefined".
- `src/features/admin/errors.spec.ts`, mỗi ca dùng body JSON thật ở mục 3:
  - `validation_failed` với `fields.slug` → "Chưa hợp lệ: slug.";
  - `synced_recently` → câu có giờ;
  - `in_use` → "đang có 3 game";
  - lỗi không phải `ApiError` → câu mất kết nối;
  - 500 không có body → "Máy chủ gặp lỗi".
- `src/shared/api/public/http.spec.ts`: gọi `get('/home', {locale:'vi', x: undefined}, ['home'])` với `fetch` giả, kiểm URL đúng `http://localhost:4020/api/v1/public/home?locale=vi&_v=5` và header `x-internal-token`.

**Lệnh:**
```bash
npm run api:check && npm run lint && npm run typecheck && npm test
```

## 7. Hoàn thành khi

- [ ] `npm run api:check` in "types match the contract".
- [ ] Không còn chuỗi `localhost:4000` trong `src/` và `next.config.ts`.
- [ ] `curl -s -o /dev/null -w '%{http_code}' http://localhost:3020/admin-api/auth/me` trả `401` (đi qua rewrite tới FastAPI, chứ không phải 404 của Next).
- [ ] Test đơn vị mới xanh.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Rủi ro:** commit 4 làm hỏng trang công khai nếu file 02 chưa xong. Hoàn tác bằng một commit mới đảo `next.config.ts` (không reset).
- **Rủi ro:** `openapi-typescript` đổi tên kiểu khi backend đổi schema. `api:check` trong lint bắt việc lệch.
- **Câu hỏi:** Q1 ở `00-index.md` (trạng thái viết thường).
