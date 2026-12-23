# 10. Chạy frontend với backend thật, và bộ e2e

**Trạng thái (2026-12-23): bộ e2e chạy được trên stack dev, chưa làm stack e2e riêng.**
- Đạt: desktop + Pixel 7, gồm các ca cho bảng Kênh code và nút "Báo hết hạn". Chạy với `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-0000000000000000` (đặt cho cả web lẫn playwright) thì 37/37; không đặt thì các ca cookie và quảng cáo tự bỏ qua.
- Stack đang dùng: API 4020 và worker với `backend/.env` (DB `giftcode_py`), web 3000. Worker phải chạy thì trang công khai mới làm mới.
- Spec tự tạo dữ liệu `e2e-…`/`E2E…` qua admin API (`e2e/helpers.ts`); teardown xóa hết. Riêng nguồn "E2E manual source" được giữ lại vì API không xóa nguồn.
- API giới hạn 5 lần gửi code mỗi giờ: chạy nhiều lần thì ca "submit a code" tự bỏ qua.
- Chưa làm: global setup, server fixture, DB `giftcode_e2e`, cổng 3020, `.env.*.example` (mục 4).
- Máy chưa có đúng bản trình duyệt của Playwright thì đặt `E2E_CHROME_PATH`.

## 1. Mục tiêu và phạm vi

**Mục tiêu:**
- Một lệnh dựng được stack thử: Postgres + FastAPI + worker + Next ở cổng riêng.
- Bộ Playwright chạy trên stack đó, với dữ liệu thử cố định và tự dọn sau khi chạy.
- Đây là điều kiện để mọi file 01 tới 09 được coi là xong.

**Trong phạm vi:**
- `frontend/.env.local.example`, `frontend/README.md` (mục chạy local);
- `frontend/e2e/setup/*` (global setup), `frontend/e2e/global-teardown.ts`;
- server fixture cho nguồn đồng bộ;
- script `frontend/scripts/e2e-stack.sh` (chỉ in hướng dẫn và kiểm điều kiện, không khởi động backend thay người dùng; xem ADR 0011).

**Ngoài phạm vi:** CI trên GitHub (ghi ở mục 8). Cấu hình phía backend nằm ở [BE 01](../../../backend/docs/plans/01-local-stack-and-env.md).

## 2. Luồng end-to-end

1. **Backend** (theo BE 01), mỗi lệnh ở một terminal:
   ```bash
   cd backend
   docker compose up -d postgres
   docker exec giftcode-platform-postgres-1 createdb -U gift giftcode_e2e   # một lần
   set -a; . ./.env.e2e; set +a      # NODE_ENV=test, PORT=4020, DATABASE_URL=.../giftcode_e2e, PUBLIC_WEB_URL=http://localhost:3020, FIXTURE_ORIGIN=http://127.0.0.1:4410, MEDIA_LOCAL_DIR=./.media-e2e
   uv run giftcode migrate && uv run giftcode catalog import && uv run giftcode seed-demo
   uv run giftcode create-admin "$E2E_ADMIN_EMAIL" "$E2E_ADMIN_PASSWORD" owner
   uv run uvicorn giftcode.main:create_app --factory --port 4020
   uv run giftcode-worker
   ```
2. **Server fixture**: `node frontend/e2e/fixtures/server.mjs` nghe `127.0.0.1:4410` và phục vụ:
   - `/hoyo-genshin.json`: bản ghi thật của hoyo-codes, rút gọn còn 3 code;
   - `/wiki.json`: trang MediaWiki mẫu;
   - `/robots.txt`: `User-agent: *` / `Allow: /`.
3. **Web**:
   ```bash
   cd frontend
   API_URL=http://localhost:4020 INTERNAL_API_TOKEN=<giống backend> REVALIDATE_SECRET=<giống backend> PUBLIC_WEB_URL=http://localhost:3020 npx next dev -p 3020
   ```
4. **Chạy e2e**:
   ```bash
   E2E_BASE_URL=http://localhost:3020 E2E_PG_DB=giftcode_e2e E2E_FIXTURE_URL=http://127.0.0.1:4410 npx playwright test
   ```
   - `global-setup` kiểm `GET http://localhost:4020/readyz` = `ready` và `GET /admin-api/auth/me` = 401, nếu không thì dừng với câu hướng dẫn.
   - Các spec chạy lần lượt (`workers: 1`).
   - `global-teardown` xoá mọi game có slug `e2e%` và code `E2E%` bằng SQL trong container.
5. **Kiểm làm mới trang:** ca duyệt code (file 05) chờ trang công khai đổi. Việc này chứng minh đủ chuỗi admin → outbox → worker → `POST /api/revalidate` → trang.

## 3. Biến môi trường

| Biến | Ở đâu | Giá trị thử | Ghi chú |
| --- | --- | --- | --- |
| `API_URL` | web | `http://localhost:4020` | |
| `INTERNAL_API_TOKEN` | web + API | ≥16 ký tự, giống nhau | |
| `REVALIDATE_SECRET` | web + API | ≥16 ký tự, giống nhau | |
| `PUBLIC_WEB_URL` | web + API | `http://localhost:3020` | API dùng để gọi revalidate |
| `E2E_BASE_URL` | playwright | `http://localhost:3020` | |
| `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD` | playwright + create-admin | tạo mới cho test, **không** dùng tài khoản thật | ghi vào `frontend/.env.e2e.local` (đã gitignore) |
| `E2E_PG_CONTAINER`, `E2E_PG_DB`, `E2E_PG_USER` | teardown | `giftcode-platform-postgres-1`, `giftcode_e2e`, `gift` | mặc định cũ là `giftcode_ui`, đổi thành `giftcode_e2e` |
| `E2E_FIXTURE_URL` | playwright | `http://127.0.0.1:4410` | |
| `FIXTURE_ORIGIN` | API | `http://127.0.0.1:4410` | chỉ khi `NODE_ENV=test`, xem BE 01 |

## 4. File tạo và sửa

| File | Việc |
| --- | --- |
| `.env.local.example` | **mới**: 4 biến web với giá trị giả |
| `.env.e2e.example` | **mới**: biến E2E với giá trị giả |
| `README.md` | mục "Chạy với backend thật" (các lệnh ở mục 2) |
| `e2e/setup/global-setup.ts` | **mới**: kiểm readyz, đăng nhập một lần rồi lưu `storageState` vào `e2e/.auth/owner.json` (gitignore) |
| `e2e/fixtures/server.mjs`, `e2e/fixtures/*.json` | **mới**: server tĩnh dùng `node:http`, không thêm thư viện |
| `e2e/global-teardown.ts` | DB mặc định `giftcode_e2e`; sửa comment "NestJS has no endpoint"; kiểm lại tên cột (`code_raw`, `merged_into`, `game_id`: vẫn đúng với FastAPI, đã đối chiếu `codes/db/models.py`) |
| `playwright.config.ts` | `globalSetup`, `use.storageState` cho project admin; comment `pnpm` đổi thành `npx` |
| `.gitignore` | `e2e/.auth/`, `.env.e2e.local` |

## 5. Các bước

1. `docs(frontend): run the web against a local FastAPI`: README, `.env.*.example`.
2. `test(e2e): global setup, fixture server and teardown for the FastAPI stack`: e2e/setup, fixtures, teardown, config, gitignore.

## 6. Kiểm thử

- `npx playwright test --list` liệt kê đủ spec, không lỗi import.
- Tắt API rồi chạy: global-setup dừng ngay với câu "API chưa chạy ở http://localhost:4020" (không treo 30 giây mỗi spec).
- Chạy hết một lần trên stack trống: sau teardown, `select count(*) from games where slug ilike 'e2e%'` = 0.

## 7. Hoàn thành khi

- [ ] Người mới làm theo README dựng được stack trong 15 phút.
- [ ] Playwright chạy được ca login (file 04) trên stack này.
- [ ] Teardown để DB sạch.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Không dùng cổng 3000, 4099, 3210.** Web thử chạy ở 3020.
- **Tiến trình lạ:** máy owner có `node dist/main.js` và `node dist/worker.js` (có thể là NestJS cũ) đang chạy. Kế hoạch không đụng tới; owner tự xác nhận và tắt.
- **CI (sau):** một GitHub Action trong `frontend/` checkout `backend/` cùng nhánh, `docker compose up -d`, chạy các lệnh ở mục 2, rồi `npx playwright test`. Làm khi hai repo đã có remote.
