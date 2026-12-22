---
name: frontend-architecture
description: Quy tắc UI và code cho frontend Next.js của giftcode (Astryx + Tailwind như Trellis, lớp API tách riêng, luồng trang game). Đọc trước khi thêm hoặc sửa màn hình, component, style, gọi API hoặc test trong frontend/.
---

# Quy tắc frontend giftcode

Giải thích đầy đủ ở `../docs/FRONTEND.md` (sau khi tách repo: `docs/FRONTEND.md`). Khối Astryx trong `AGENTS.md` là hướng dẫn dùng CLI. Chỗ nào khác với file này thì file này thắng.

## Giao diện
- **Component:** mọi control dùng Astryx. Không tự viết button, input, select, dialog, table, badge, toast hay tabs. `src/ui/` chỉ chứa thứ Astryx không có, và chỉ tạo nhóm khi có từ ba component trở lên dùng chung.
- **Trước khi dựng màn hình:** chạy `npx astryx build "<ý tưởng>"`, rồi `npx astryx template <tên>`. Đọc props bằng `npx astryx component <Tên>` trước khi dùng.
- **Tailwind chỉ lo bố cục và khoảng cách.**
  - Không viết lại style mà Astryx đã có.
  - Màu chỉ dùng token ngữ nghĩa (`bg-surface`, `text-fg-muted`…). Không mã màu, không class bảng màu, không giá trị tùy ý cho màu, z-index, duration hay font.
- **Thứ tự layer CSS:** `globals.css` là stylesheet nạp đầu tiên, khai báo `@layer reset, theme, base, astryx-base, astryx-theme, components, utilities;` trước mọi `@import`. Không thêm reset ngoài layer.
- **Font:** Inter (latin, vietnamese) và JetBrains Mono cho mã code. Dùng thang cỡ chữ sẵn có, không cỡ tùy ý. Số dùng `tabular-nums`.
- **Admin:** nội dung chiếm toàn bộ chiều rộng, không có `max-w`. Thanh bên cao hết màn hình. Bảng dùng Table của Astryx theo `docs/FRONTEND.md` mục 3.
- **Trang công khai:** phẳng, tối giản như Trellis (không dùng màu "gamer"). Làm đúng luồng ở `docs/FRONTEND.md` mục 4. Hai điều bắt buộc:
  - code đầu tiên hiện ra mà không phải cuộn ở khổ 375×667;
  - quảng cáo không nằm giữa các code còn dùng được và cách nút Copy ít nhất 32px.
- **Chuyển động:** tôn trọng `prefers-reduced-motion`. Phần tử có `reveal` không được đồng thời là phần tử di chuyển khi rê chuột.
- **Thiết kế cho khổ 375px trước.** Trang không được cuộn ngang.

## Astryx trước, Tailwind sau (bắt buộc; chi tiết `docs/FRONTEND.md` mục 2b)
- Mỗi trang bắt đầu từ `astryx build` và `astryx template`. Tìm component (`astryx search`) trước khi tự viết.
- Chữ chỉ qua `Text`/`Heading` của Astryx. Cấm `text-<cỡ>`, `font-*`, `tracking-*`, `uppercase` trong `features/` và `app/`.
- Tailwind chỉ cho bố cục. Cấm `bg-*`, `border-*`, `rounded-*`, `shadow-*`, gradient, màu tự chế, ruy-băng, stagger.
- Trạng thái chỉ dùng `Badge` `variant`. Một màu thương hiệu duy nhất.
- Thẻ tối giản: thông tin phụ đặt trong Tooltip hoặc phần mở rộng.
- `astryx doctor --built` phải đạt. Lint chặn các class bị cấm.

## Code
- **Lớp API:**
  - HTTP chỉ nằm trong `src/shared/api/<tài_nguyên>.ts`. Kiểu sinh từ `../backend/openapi.json` (`npm run api:types`). Không tự viết kiểu trùng với kiểu đã sinh.
  - Dữ liệu API được đổi sang kiểu giao diện ở `src/entities/<x>/model` hoặc `features/<x>/model`. Component không nhận dữ liệu API thô.
- **Trạng thái trên URL:** lọc, tìm, sắp xếp và trang đều nằm trên URL search params, qua một adapter chung.
- **Server và client component:**
  - Trang công khai là Server Component có ISR. Chỉ phần tương tác mới dùng `"use client"`.
  - Không truyền hàm từ Server Component sang Client Component. Icon lấy qua `src/ui/icons`. Không dùng `as={Link}`; LinkProvider đã định tuyến mọi `href`.
- **i18n:** mọi chữ hiện ra đều qua `t()`, ở cả vi và en. `src/ui/` không gọi `useTranslations`; nó nhận chữ đã dịch qua props.
- **Kích thước file:** mỗi component một file, nên dưới 250 dòng; quá thì tách theo trách nhiệm.
- **Phân tầng thư mục:** `app/` (route) → `features/` → `entities/` → `shared/` và `ui/`. Tầng dưới không import tầng trên.

## Kiểm tra trước khi báo xong
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` đều đạt. E2E Playwright đạt trên desktop và Pixel 7.
- Chụp ảnh và tự xem lại:
  - admin ở 1440 và 1920px, sáng và tối;
  - trang công khai ở 375 và 1440px.
- Không chạm tới thư mục Trellis và cổng 3210. Không commit khi chủ dự án chưa đồng ý.

## Commit theo tính năng (chủ dự án yêu cầu 2026-12-22, để rollback được)
- Làm trên nhánh `rebuild/fastapi-astryx`. Không đổi nhánh, không rebase, reset, stash, amend hay push.
- Mỗi tính năng hoặc module xong và mọi kiểm tra đều đạt thì commit một lần. Không commit code đang đỏ.
- Message theo Conventional Commits: `refactor(backend): ads module ...`, `feat(frontend): game page date grouping ...`, có phần thân nói vì sao.
- Chỉ commit đường dẫn của mình, dùng `git add <đường dẫn>` rồi `git commit -m "..." -- <đường dẫn>`. Không dùng `git add -A` hay `git add .`, vì agent khác đang làm chung cây thư mục.
- Gặp `index.lock` thì chờ vài giây rồi thử lại, không xóa file khóa.
- Không commit `.env`, secret, file nháp hay ảnh chụp test.
