# Plan 17: admin kéo thả vị trí banner

Trạng thái: **đã làm** (duyệt và làm 2026-12-23). Phần API ở BE [13](../../../backend/docs/plans/13-banner-moves-and-site-navigation.md) mục A.

## Mục tiêu
Owner mở màn Quảng cáo, thấy sơ đồ từng trang, kéo banner từ ô này sang ô khác, và trang công khai đổi theo ngay.

## Hiện trạng (đọc code 2026-12-23)
- `features/admin/ads/placements-card.tsx` là một bảng: chỉ thêm, bật/tắt, xoá. Muốn đổi chỗ phải xoá rồi tạo lại. Chưa sửa được nội dung banner.
- `ad-slots.ts` có 8 ô. Trang công khai chỉ hiện banner có `slotKey` trùng một ô (`features/site/ad-slot.tsx`, `sponsor-card.tsx`).
- `PATCH /admin/ad-placements/{id}` nhận `slotKey`, `pageType`, nên chuyển vào **ô trống** được ngay. Chuyển vào **ô đã có banner** thì đụng ràng buộc duy nhất, cần API đổi chỗ (BE 13).
- `createReorderable` của Astryx chỉ sắp xếp trong một danh sách, không kéo giữa nhiều ô.

## Quyết định
1. **Kéo giữa các ô định sẵn, không thả tự do.** Thả tự do có thể đặt quảng cáo giữa các code hoặc sát nút Sao chép, dễ bị AdSense phạt và làm người dùng bấm nhầm.
2. **Thả vào ô đang có banner thì hai banner đổi chỗ.** Không ghi đè, không mất banner nào.
3. **Kéo được giữa các trang**, ví dụ từ Trang chủ sang Trang game.
4. **Ô "sau lần chép thứ 3" không nhận AdSense.** Khi đang kéo banner AdSense, ô này mờ đi và ghi lý do. Đổi chỗ cũng kiểm cả hai chiều.
5. **Thư viện:** thêm `@dnd-kit/core`, chỉ nạp ở màn Quảng cáo. Nó lo chuột, cảm ứng, bàn phím và thông báo cho trình đọc màn hình. Chốt phiên bản hợp React của dự án lúc cài.
6. **Có đường không cần kéo:** mỗi banner có menu "Chuyển tới…" liệt kê các ô.
7. **Lưu ngay khi thả**, kèm thông báo có nút "Hoàn tác" (gọi lại API chuyển về ô cũ).

## Màn hình
```
Quảng cáo > Vị trí       [Máy tính | Điện thoại]   [Ngôn ngữ: Mọi | VI | EN]
[Trang chủ] [Danh sách game] [Trang game] [Mới nhất] [Đang hot]

  Trang game (sơ đồ)
  +---------------------------+  +-----------+
  | Tên game                  |  | Liên quan |
  | Danh sách code            |  +-----------+
  +---------------------------+  | [ô] cột   |
  | [ô] sau danh sách code    |  |     bên   |
  +---------------------------+  +-----------+
  | Giới thiệu game           |
  | [ô] cuối trang            |
  +---------------------------+
  [ô] thẻ sau lần chép thứ 3

  Chưa đặt chỗ: banner có ô mà trang công khai không còn dùng
```
- Khối nội dung (tên game, danh sách code) màu xám, không kéo được. Ô trống ghi "Thả vào đây" và có nút "Thêm banner".
- Thẻ banner: tên hoặc mã đơn vị, loại, ngôn ngữ, lịch chạy, công tắc bật, menu (Sửa, Chuyển tới…, Xoá).
- Khi kéo, tab trang nào được rê vào thì mở ra để thả sang trang đó.
- Ở chế độ Điện thoại, ô cột bên ghi "Chỉ hiện trên máy tính".
- Lọc ngôn ngữ: ô có thể chứa một banner "Mọi" và mỗi ngôn ngữ một banner. Trang công khai phải ưu tiên banner đúng ngôn ngữ; hôm nay `getAds` lấy bản đầu tiên, BE 13 sửa thứ tự.

## Ô nào nên giữ (đã đo bằng quảng cáo mẫu ở 375 và 1440px)
| Ô | Đánh giá |
|---|---|
| `game-mid`, `game-sidebar`, `home-mid`, `list-mid`, `latest-mid`, `after-copy` | Giữ. Chỗ gần nút Sao chép nhất đo được là 157px |
| `game-top` | Nằm cuối trang, sát chân trang trên điện thoại, ít người thấy. Đề nghị để trống |
| `trending-mid` | Như trên. Đề nghị để trống |

Tên `game-top` gây hiểu nhầm nhưng giữ nguyên khoá vì đã nằm trong dữ liệu; màn admin chỉ hiện nhãn tiếng Việt.

## File
| File | Việc |
|---|---|
| `features/admin/ads/ad-slots.ts` | Thêm nhãn ngắn, `device`, thứ tự khối nội dung cho sơ đồ từng trang |
| `features/admin/ads/slot-board.tsx` (mới) | Khung kéo thả, tab trang, bộ lọc |
| `features/admin/ads/page-map.tsx` (mới) | Sơ đồ một trang |
| `features/admin/ads/slot-cell.tsx`, `banner-chip.tsx` (mới) | Ô thả, thẻ banner |
| `features/admin/ads/move-rules.ts` + spec (mới) | Hàm thuần: ô nào nhận banner nào, kết quả đổi chỗ |
| `features/admin/ads/placement-dialog.tsx` | Dùng cho cả thêm và sửa |
| `shared/api/admin/ads.ts` | `movePlacement`, `updatePlacement` |
| `features/admin/ads/placements-card.tsx` | Bỏ sau khi bảng mới đủ chức năng |

## Các bước
1. BE 13 mục A, sinh lại kiểu API.
2. Sửa nội dung banner bằng hộp thoại sẵn có. Commit.
3. `move-rules.ts` và test, rồi sơ đồ trang với menu "Chuyển tới…" (chưa kéo). Commit.
4. Kéo thả, Hoàn tác, bàn phím. Commit.
5. Bỏ bảng cũ, cập nhật `docs/FRONTEND.md`.

## Xong khi
- Kéo banner từ Trang chủ sang Trang game, tải lại trang công khai thấy banner ở chỗ mới và không còn ở chỗ cũ.
- Thả vào ô đã có thì hai banner đổi chỗ, không mất banner nào.
- AdSense không vào được ô "sau lần chép thứ 3" bằng kéo, menu hay gọi API trực tiếp.
- API lỗi thì banner về chỗ cũ và có thông báo.
- Làm được toàn bộ bằng bàn phím. Editor không thấy màn này.
- E2e: kéo bằng chuột, chuyển bằng menu, hoàn tác.

## Khác với thiết kế ban đầu
- Năm sơ đồ trang hiện cùng lúc, không chia tab: kéo sang trang khác không phải chờ tab mở ra. Vì vậy không có `page-map.tsx`; sơ đồ nằm trong `slot-outline.tsx`.
- Không có bộ lọc ngôn ngữ và chế độ Máy tính/Điện thoại: thẻ banner đã ghi ngôn ngữ, ô cột bên đã ghi "Chỉ hiện trên máy tính".
- `placements-section.tsx` nối bảng kéo thả với hộp thoại thêm và sửa.
- Banner đến từ ô không còn dùng thì không có nút Hoàn tác, vì không quay lại ô đó được.

## Bổ sung: kéo trên bản xem trước trang thật (chủ dự án yêu cầu và duyệt 2026-12-23)
- Màn hình từ 1024px: `live-preview.tsx` hiện trang công khai thật thu nhỏ, danh sách banner ở bên phải. Kéo từ danh sách hoặc ngay trên trang. Giữ banner trên một tab thì trang đó mở ra. Màn hình hẹp hơn vẫn dùng sơ đồ (`slot-outline.tsx`). Cả hai dùng chung `board-dnd.tsx`.
- **Không nới chính sách cấm nhúng khung.** `page-frame.tsx` tải HTML của trang rồi đưa vào iframe qua `srcdoc`, `sandbox` không có `allow-scripts`. Vì không có script nên không tính lượt xem, không gọi quảng cáo thật.
- Trang công khai đánh dấu mỗi ô bằng `data-ad-spot`, kể cả ô trống (thẻ ẩn). Bản xem trước tìm ô theo dấu này.
- Khung cao bằng cả trang nên phần tử dính (`.sticky`: header, menu, ô cột bên) được dời theo cuộn bằng tay, để ô cột bên trôi cạnh danh sách code như trên trang thật.
- AdSense hiện bằng khung xám đúng chiều cao. Trang game lấy game đã đăng, bật quảng cáo, có nhiều code nhất.

## Ngoài phạm vi
Tạo ô mới từ admin (mỗi ô phải có chỗ trong code để giữ khoảng cách với nút Sao chép), thử A/B, thống kê theo ô.
