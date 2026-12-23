# 12. Màn "Kênh code": link của 100 game, mở nhanh, dán là xong

Ngày lập: 2026-12-23. Backend: [`backend/docs/plans/09-code-channels-board.md`](../../../backend/docs/plans/09-code-channels-board.md).
**Trạng thái (2026-12-23): đã có màn `/admin/channels`.** Khác kế hoạch:
- Lọc theo nhóm game thay cho tier, vì backend không lưu tier.
- Nút kênh dùng chữ (X, Discord, Web…), vì bộ icon không có logo thương hiệu.
- "Sửa kênh" mở trang sửa game. Kênh vẫn sửa trong `backend/data/catalog/code-channels/*.json` rồi chạy import.
- Đăng code dùng `quick-import` với trạng thái `announced`, rồi đóng tín hiệu bằng `done`.
- Chưa làm: thẻ "Kênh code" trên trang sửa game, ô tín hiệu trên dashboard, phím tắt ⌘/Ctrl+Enter và e2e `admin-channels.spec.ts`.

Phụ thuộc: 04 (khung admin), 05 (tạo/import code).

## Mục tiêu

Người duyệt mở **một màn** thấy đủ 100 game:
- game nào vừa có tín hiệu cập nhật;
- link tới kênh chính thức (X, Facebook, Discord, trang chủ, YouTube, Roblox group);
- một ô dán bài để tự tách code.

Mục tiêu thời gian: dưới 15 giây mỗi game.

## Route và chỗ đặt

- Route `/admin/channels`, tên menu "Kênh code", đặt ngay dưới "Duyệt code" trong thanh bên.
- Trên dashboard, ô "Tín hiệu chưa xử lý: N" dẫn tới `/admin/channels?hasOpenAlert=true`.
- Trang sửa game có thêm thẻ "Kênh code" (danh sách link), cùng component.

## Bố cục (Astryx, theo `frontend-architecture`)

- **Đầu trang:** `PageHeader`, tiêu đề "Kênh code", mô tả "Link kênh chính thức của từng game. Bấm để mở, copy bài rồi dán để tách code."
- **Thanh lọc:** `FilterBar` gồm:
  - ô tìm game;
  - lọc nền tảng (nhiều lựa chọn);
  - lọc tier;
  - công tắc "Chỉ game có tín hiệu".

  Tất cả nằm trên URL search params.
- **Bảng:** `Table` chiếm toàn bộ chiều rộng. Mỗi dòng là một game:

| Cột | Nội dung |
| --- | --- |
| Game | ảnh bìa nhỏ, tên, `Badge` tier |
| Tín hiệu | `Badge` "Có cập nhật · 2 giờ trước" (Tooltip: "4.0.0 → 4.1.0") hoặc chữ mờ "—" |
| Kênh | hàng nút icon (X, Facebook, Discord, Web, YouTube, Roblox), mỗi nút là link `target="_blank" rel="noopener noreferrer"`; Tooltip hiện URL; kênh chính có viền nhấn |
| Tìm nhanh | nút "Google 48h" (mở `searchUrl`) |
| Code gần nhất | ngày tương đối, dùng `tabular-nums` |
| Thao tác | `RowActions`: **Dán code** (chính), "Không có code mới" (đóng alert), "Sửa kênh" (sang trang sửa game) |

- **Trạng thái rỗng:** 10 game không có kênh hiện `Badge` "Thiếu kênh", kèm nút "Thêm kênh".
- **375px:** bảng chuyển sang dạng `List` thẻ. Nút kênh xuống dòng, không cuộn ngang.

## Hộp thoại "Dán code"

1. `Dialog` có:
   - `Textarea` "Dán nội dung bài đăng";
   - ô "Link bài" (không bắt buộc, dùng làm bằng chứng);
   - game điền sẵn nếu mở từ một dòng.
2. Bấm "Tách code" thì gọi `POST /admin/codes/extract`, rồi hiện danh sách ứng viên:
   - `Checkbox` cho mỗi code, chọn sẵn những code chưa có;
   - code đã có thì tô xám, có nhãn "Đã có";
   - ô phần thưởng và ngày hết hạn sửa được.
3. Không có `gameId` thì hiện game đoán được trong một `Select` để xác nhận.
4. Bấm "Đăng N code" thì gọi API tạo hoặc import code của file 05, kèm `sourceUrl`. Sau đó đóng alert với `outcome=codes_added`, `Toast` báo kết quả, và dòng trong bảng cập nhật.
5. Phím tắt: `⌘/Ctrl+Enter` để tách, rồi để đăng.

## Lớp API

- `src/shared/api/code-channels.ts`:
  - `listCodeChannelBoard(params)`;
  - `extractCodes(body)`;
  - `resolveAlert(id, outcome)`.
- Kiểu lấy từ `generated/schema.d.ts`.
- `features/admin/channels/model.ts` đổi dữ liệu API sang kiểu giao diện, gồm ánh xạ nền tảng sang icon và nhãn tiếng Việt.

## File

```
src/app/admin/channels/page.tsx
src/features/admin/channels/channels-page.tsx
src/features/admin/channels/channel-links.tsx      # dùng lại ở trang sửa game
src/features/admin/channels/paste-codes-dialog.tsx
src/features/admin/channels/model.ts
src/shared/api/code-channels.ts
e2e/admin-channels.spec.ts
```

## E2E

- Lọc "Chỉ game có tín hiệu": URL đổi, chỉ còn các dòng có `Badge`.
- Nút X của Wuthering Waves có `href` đúng và `target=_blank`.
- Dán bài mẫu: tách ra đúng code, code đã có bị tắt; đăng xong thì `Toast` hiện và tín hiệu mất.
- Khổ 375px không cuộn ngang.

## Xong khi

- `lint`, `typecheck`, `test`, `api:check` và E2E đều xanh trên desktop và Pixel 7.
- Đã chụp màn ở 1440px và 1920px, giao diện sáng và tối.
