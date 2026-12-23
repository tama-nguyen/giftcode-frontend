# 11. Dọn dẹp sau khi chuyển xong

## 1. Mục tiêu và phạm vi

**Mục tiêu:** xoá phần còn lại của bản NestJS và mock API, để code chỉ còn một cách gọi API.

**Trong phạm vi:**
- `admin()`, `adminUpload()`, `useAdmin(path)`;
- kiểu cũ trong `src/shared/api/contracts/admin.ts`;
- comment nhắc `apps/api`, `NestJS`, `packages/contracts`;
- `docs/FRONTEND.md` mục 5;
- danh sách miễn lint `ASTRYX_FIRST_PENDING` trong `eslint.config.mjs`.

**Ngoài phạm vi:** đổi giao diện.

## 2. Luồng

Không có luồng người dùng mới. Kiểm bằng grep và bộ test đầy đủ.

## 3. Ánh xạ

| Cũ | Thay bằng |
| --- | --- |
| `admin(path, init)` | hàm có tên trong `src/shared/api/admin/<resource>.ts` |
| `adminUpload` | `uploadMedia` |
| `useAdmin<T>(path)` | `useAdminQuery(key, load)` |
| `contracts/admin.ts` (snake_case) | kiểu giao diện trong từng file adapter; file chỉ còn kiểu dùng chung, hoặc xoá |
| `contracts/public.ts` (copy tay) | giữ kiểu giao diện; trường trùng với schema thì khai báo `type X = Schemas['...']` |

## 4. File

- `src/shared/api/admin/client.ts`: chỉ còn `ApiError`, `setCsrf`, `getCsrf`.
- `src/features/admin/hooks.ts`: xoá `useAdmin`.
- `src/shared/api/contracts/admin.ts`: xoá phần không còn dùng.
- `src/shared/api/public/catalog.ts`: bỏ comment "moving to the new FastAPI contract".
- `scripts/api-types.mjs`: bỏ comment NestJS.
- `e2e/global-teardown.ts`: bỏ comment NestJS.
- `eslint.config.mjs`: bỏ khỏi `ASTRYX_FIRST_PENDING` mọi file đã viết lại; sửa lỗi lint còn lại.
- `docs/FRONTEND.md`: mục 5 mô tả lớp API mới.
- Mock API trong scratchpad không nằm trong repo, không cần xoá.

## 5. Các bước

1. `refactor(admin): remove the untyped admin client and useAdmin`.
2. `refactor(api): drop NestJS-era contract types and comments`.
3. `chore(lint): shrink the astryx-first exemption list`.

## 6. Kiểm thử

```bash
grep -rn "apps/api\|NestJS\|giftcodes\|admin-api/export\|/v1/public\|useAdmin<\|admin(\`" src e2e scripts   # không còn kết quả
npm run lint && npm run typecheck && npm test && npm run api:check
E2E_BASE_URL=http://localhost:3020 npx playwright test
```

## 7. Hoàn thành khi

- [ ] Các lệnh trên đều đạt, cả bộ e2e xanh.
- [ ] `ASTRYX_FIRST_PENDING` chỉ còn file chưa viết lại (liệt kê trong commit message).

## 8. Rủi ro

- Xoá `useAdmin` trước khi trang cuối chuyển xong sẽ làm typecheck đỏ. Chỉ làm khi grep ở mục 6 sạch.
