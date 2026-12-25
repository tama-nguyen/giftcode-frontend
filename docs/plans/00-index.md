# Kế hoạch frontend: nối giao diện với backend FastAPI

Ngày lập: 2026-12-23. Thay cho file gộp `../../../backend/docs/plans/2026-12-23-integration-worker-hot-games.md`.
Mỗi file dưới đây là một tính năng, viết đủ từ thao tác người dùng tới bảng trong cơ sở dữ liệu, để người code làm theo mà không phải đoán.

## Bối cảnh ngắn

> Hiện trạng trước khi làm (2026-12-23). Frontend nay đã chạy hoàn toàn trên FastAPI.

- Frontend (`frontend/`, Next.js 16 + Astryx) vẫn gọi API theo kiểu của bản NestJS đã xoá: tiền tố `/admin-api/*`, `/v1/public/*`, tên `giftcodes`, `taxonomy`, phân trang `limit/offset`, dữ liệu snake_case và số đếm là chuỗi, trạng thái viết hoa `PENDING`.
- Backend (`backend/`, FastAPI) dùng `/api/v1/admin/*`, `/api/v1/public/*`, phân trang `page/pageSize` (tối đa 100) trả `{items, page, pageSize, total}`, camelCase, số nguyên, trạng thái viết thường, lỗi dạng `{"error": {"code", "message", "fields"}}`.
- Backend là nguồn đúng (ADR 0010). Mọi sửa đổi nằm ở frontend, trừ vài bổ sung nhỏ ở `../../../backend/docs/plans/08-small-api-additions.md`.
- `backend/openapi.json` khớp với code hiện tại. `npm run api:types` và `openapi-fetch` đã có sẵn nhưng chưa từng chạy.

## Thứ tự làm

Trạng thái đối chiếu với code ngày 2026-12-25. Xong bước nào thì sửa bảng trong cùng commit.

| # | File | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| 10 | [10-local-stack-and-e2e.md](10-local-stack-and-e2e.md) | BE [01](../../../backend/docs/plans/01-local-stack-and-env.md) | một phần: e2e đạt trên stack dev |
| 01 | [01-api-foundation.md](01-api-foundation.md) | 10 | đã làm |
| 02 | [02-public-reads.md](02-public-reads.md) | 01 | đã làm, đã commit, e2e đạt |
| 03 | [03-public-writes.md](03-public-writes.md) | 01, BE [08](../../../backend/docs/plans/08-small-api-additions.md) mục IP | đã làm, đã commit, e2e đạt |
| 04 | [04-admin-auth-shell-dashboard.md](04-admin-auth-shell-dashboard.md) | 01 | đã làm, đã commit, e2e đạt |
| 05 | [05-admin-codes-review-import-export.md](05-admin-codes-review-import-export.md) | 04 | đã làm, đã commit, e2e đạt |
| 06 | [06-admin-games-links-taxonomy-media.md](06-admin-games-links-taxonomy-media.md) | 04 | đã làm, đã commit, e2e đạt |
| 07 | [07-admin-sources-runs-workers.md](07-admin-sources-runs-workers.md) | 04, BE [02](../../../backend/docs/plans/02-worker-enable-hoyo.md) | đã làm, đã commit |
| 08 | [08-admin-ads.md](08-admin-ads.md) | 04 | đã làm, đã commit, e2e đạt. Kéo thả ở file 17 |
| 09 | [09-admin-new-screens.md](09-admin-new-screens.md) | 04, 07, BE [04](../../../backend/docs/plans/04-signals-and-alerts.md) | chưa làm: chưa có màn Cảnh báo và Người dùng. Kênh code đã có ở file 12 |
| 12 | [12-admin-code-channels-board.md](12-admin-code-channels-board.md) | 04, 05, BE [09](../../../backend/docs/plans/09-code-channels-board.md) | đã làm: `/admin/channels` |
| 13 | [13-security-hardening.md](13-security-hardening.md) | | đã làm (2026-12-23) |
| 14 | [14-seo-adsense-compliance.md](14-seo-adsense-compliance.md) | BE [11](../../../backend/docs/plans/11-seo-content-compliance.md) cho mục 2, 3 | gần xong: còn mục 3 (dòng xác minh). Mục 2 đã bỏ theo quyết định của chủ dự án |
| 15 | [15-blog.md](15-blog.md) | BE [12](../../../backend/docs/plans/12-blog.md) | chưa làm |
| 16 | [16-sponsor-card-after-copy.md](16-sponsor-card-after-copy.md) | | đã làm (2026-12-23) |
| 17 | [17-admin-drag-banners.md](17-admin-drag-banners.md) | BE [13](../../../backend/docs/plans/13-banner-moves-and-site-navigation.md) mục A | đã làm (2026-12-23) |
| 18 | [18-admin-navigation-footer-pages.md](18-admin-navigation-footer-pages.md) | BE [13](../../../backend/docs/plans/13-banner-moves-and-site-navigation.md) mục B, C | đã làm (2026-12-23) |
| 11 | [11-cleanup.md](11-cleanup.md) | 02 tới 09, 12 | một phần: còn `adminUpload`, `contracts/admin.ts`, vài comment nhắc NestJS và danh sách `ASTRYX_FIRST_PENDING` |

File 10 đứng đầu vì mọi bước sau cần môi trường chạy thật (FastAPI + Postgres + Next ở cổng riêng) để kiểm.
Các file 05, 06, 07, 08 độc lập nhau sau khi 04 xong, có thể làm song song nếu không đụng chung file.

## Quy ước chung cho mọi file

- Nhánh `rebuild/fastapi-astryx`. Commit theo tính năng, chỉ đường dẫn của mình: `git add <paths>` rồi `git commit -m "..." -- <paths>`. Không push, rebase, reset, stash, amend.
- Cổng 3000 (next dev của owner), 4099 (mock API), 3210 (Trellis) đang dùng: không chạm. Môi trường thử dùng web `3020`, API `4020`.
- Mỗi bước phải xanh: `npm run lint && npm run typecheck && npm test && npm run api:check`, cộng các spec Playwright nêu trong file, chạy với `E2E_BASE_URL=http://localhost:3020`.
- Component không nhận dữ liệu API thô: HTTP nằm trong `src/shared/api/**`, đổi sang kiểu giao diện ngay ở đó (quy tắc `frontend-architecture`).
- Chữ hiện ra là tiếng Việt cho admin; trang công khai qua `t()` cả vi và en.

## Quyết định chung đã chốt trong các kế hoạch (owner có thể bác)

1. **Trạng thái viết thường trong toàn bộ giao diện** (`pending`, `announced`…), khớp API và URL. Nếu owner không đồng ý, chỉ đổi hàm `toUiStatus` trong file 01.
2. **Đường dẫn trình duyệt giữ nguyên** `/admin-api/*`, `/v1/feedback`, `/v1/submissions`, `/v1/events`, chỉ đổi đích rewrite trong `next.config.ts`. Lý do: Caddy chặn `/api/v1/public/*` từ ngoài (`backend/infra/caddy/Caddyfile`), và cookie admin cần cùng origin.
3. **Admin dùng `openapi-fetch` có kiểu sinh từ `openapi.json`**; trang công khai (chạy trên server, cần `next: {tags, revalidate}`) giữ hàm `get()` tự viết nhưng kiểu đường dẫn và dữ liệu lấy từ `generated/schema.d.ts`. Lý do: `openapi-fetch` gọi `fetch(Request)` nên mất tuỳ chọn `next` của Next.

## Câu hỏi còn chờ owner

| # | Câu hỏi | Ảnh hưởng tới |
| --- | --- | --- |
| Q1 | Đồng ý dùng trạng thái viết thường trong toàn bộ giao diện? | 01, 02, 05 |
| Q2 | Giữ trang "Nơi lấy code" chung cho mọi game (cần BE thêm `GET /admin/links`) hay chỉ để trong trang sửa game? | 06, BE 08 |
| Q3 | Trang "Hoạt động gần đây" trên tổng quan: hiện lần đồng bộ gần nhất của các nguồn (giữ ý nghĩa cũ) hay nhật ký thao tác admin (`recentActivity` backend đang trả)? Kế hoạch chọn hiện cả hai ở hai tab. | 04 |
| Q4 | Thêm màn hình quản lý người dùng (owner tạo editor) ngay đợt này hay để sau? | 09 |
