# Plan 16 (frontend): thẻ tài trợ sau lần copy thứ 3

Trạng thái: **chưa làm** (lập 2026-12-23). Chủ dự án chọn: hiện ở lần bấm thứ 3, không ẩn, không tự chuyển trang.

## Người dùng thấy gì
1. Lần 1 và 2: copy như bình thường.
2. Lần 3: code vẫn được copy và toast vẫn báo. Sau đó một thẻ nhỏ hiện ở góc dưới, ghi rõ "Tài trợ" hoặc "Link tiếp thị liên kết", có tên, một câu mô tả, nút mở và nút đóng.
3. Chỉ khi người dùng tự bấm nút mở thì trang của nhà tài trợ mới mở, ở tab mới.

## Vì sao không tự chuyển trang
- Bấm Copy mà bị đưa sang quảng cáo là click ngoài ý muốn. AdSense cấm và có thể khóa tài khoản: https://support.google.com/adsense/answer/1346295
- Google Search coi chuyển hướng lén là spam: https://developers.google.com/search/docs/essentials/spam-policies

## Quy tắc
- Không đặt AdSense trong thẻ này. Chỉ dùng nhà cung cấp `affiliate` hoặc `sponsored`.
- Thẻ không che nút Copy hay danh sách code, không chiếm hết màn hình điện thoại, không có đếm ngược, không giấu nút đóng.
- Mỗi người thấy tối đa 1 lần mỗi ngày. Đã đóng thì 7 ngày sau mới hiện lại.
- Chỉ đếm lần copy thành công. "Copy tất cả" tính là một lần.
- Link có `rel="sponsored nofollow noopener"`.
- Không có quảng cáo đang bật thì không hiện gì.

## Việc cần làm
| Phần | Việc |
|---|---|
| Backend | Thêm vị trí `after-copy` vào danh sách vị trí quảng cáo; từ chối provider `adsense` ở vị trí này. Thêm sự kiện `sponsor_view`, `sponsor_click`, `sponsor_close`. |
| Admin | Trang Quảng cáo có thêm vị trí này và công tắc bật, tắt. |
| `src/features/site/copy-count.ts` | Hàm thuần: nhận số lần copy, ngày hiện gần nhất, ngày đóng gần nhất; trả về có hiện hay không. Lưu ở `localStorage`; trình duyệt chặn thì không hiện. |
| `src/features/site/sponsor-card.tsx` | Thẻ bằng component Astryx, nhận dữ liệu hiển thị, chữ qua i18n vi/en, đóng được bằng phím Esc. |
| `copy-button.tsx` | Sau khi copy xong thì báo cho thẻ; không đổi hành vi copy. |
| Trang quyền riêng tư | Ghi thêm việc lưu số lần copy trên máy người dùng. |

## Test
- Unit cho `copy-count`: lần 1, 2, 3; cùng ngày; sau khi đóng; `localStorage` bị chặn.
- E2E desktop và Pixel 7: copy 3 lần thì thẻ hiện, clipboard đúng code, địa chỉ trang không đổi, không có tab mới; đóng rồi copy tiếp thì không hiện lại.

## Đo hiệu quả
So số lần copy mỗi lượt xem trước và sau khi bật. Nếu giảm quá 5% trong 2 tuần thì tắt.
