# Plan 18: admin sửa sidebar, footer và nội dung các trang thông tin

Trạng thái: **đã làm** (duyệt và làm 2026-12-23). Phần API ở BE [13](../../../backend/docs/plans/13-banner-moves-and-site-navigation.md) mục B, C.

## Mục tiêu
Owner tự sửa, không cần sửa code: mục và thứ tự trong sidebar, các cột link ở footer, và nội dung trang Giới thiệu, Liên hệ, Chính sách quyền riêng tư, Điều khoản sử dụng, Miễn trừ trách nhiệm.

## Hiện trạng (đọc code 2026-12-23)
| Phần | Admin sửa được | Còn thiếu |
|---|---|---|
| Nội dung trang | Tab "Trang": SEO, tiêu đề, mở đầu, nội dung, hai ngôn ngữ | **Miễn trừ trách nhiệm chưa có** trong danh sách trang |
| Ô "Nội dung" | Gợi ý ghi `## Tiêu đề` và `- ` tạo đề mục và danh sách | **Lỗi có sẵn:** `info-page.tsx` in chữ thường, người đọc thấy cả dấu `##` |
| Chữ mặc định | Ô để trống thì dùng chữ trong `content/info-pages.ts` | Admin không thấy chữ mặc định, phải viết lại từ đầu |
| Footer | Slogan, ghi chú, liên hệ, mạng xã hội | Link và tên cột viết cứng trong `site-footer.tsx` |
| Sidebar | Không | Mục viết cứng trong `public-side-nav.tsx`, menu điện thoại trong `site-header.tsx` |

## Quyết định
1. **Một nguồn cho menu.** Sidebar máy tính và menu điện thoại đọc cùng một danh sách.
2. **Mục có sẵn và mục tự thêm.** Mục có sẵn (Trang chủ, Game, Code mới nhất, Đang hot, Thể loại, Chủ đề, Hệ game) được đổi tên, ẩn, đổi thứ tự, nhưng không đổi link. Mục tự thêm có tên vi/en và link nội bộ (`/...`) hoặc `https://`.
3. **Không ẩn được:** Trang chủ, đổi ngôn ngữ, giao diện; ở footer là Chính sách quyền riêng tư, Điều khoản, Liên hệ và Cài đặt cookie. Đây là các link cần cho AdSense và quyền rút lại đồng ý.
4. **Footer tối đa 3 cột, mỗi cột 8 link.** Cột Thể loại tự lấy theo dữ liệu game, chỉ bật hoặc tắt.
5. **Sắp xếp bằng `createReorderable` của Astryx**, kéo được bằng chuột, cảm ứng và bàn phím, không thêm thư viện.
6. **Nội dung là văn bản có định dạng nhẹ, không nhận HTML.** Hỗ trợ `## đề mục`, `- danh sách`, `[chữ](link)`. Trang tự dựng từng phần tử nên không chèn được mã độc. Link chỉ nhận `/...`, `https://` và `mailto:`.
7. **Phần cookie và Google trong Chính sách quyền riêng tư luôn tự sinh** theo công cụ đang bật, nối sau chữ của owner. Nếu cho ghi đè, chính sách có thể nói sai so với trang thật.
8. **Tên trống ở một ngôn ngữ** thì dùng tên mặc định; mục tự thêm bắt buộc đủ vi và en.

## Màn hình
Màn "Trang web" thêm tab **Menu và chân trang**, tab **Trang** được nâng cấp.

```
Menu và chân trang
  Menu bên trái                               [Thêm link]
   = Trang chủ        (cố định)
   = Game             hiện   [Sửa tên]
   = Code mới nhất    hiện   [Sửa tên]
   = Thể loại         hiện   [Sửa tên]
  Chân trang                                  [Thêm cột]
   Cột "Khám phá"     link kéo thả, thêm, ẩn
   Cột "Thông tin"    Quyền riêng tư (bắt buộc), ...
  Xem trước: máy tính | điện thoại
  [Về mặc định]                    [Bỏ thay đổi] [Lưu]

Trang > Miễn trừ trách nhiệm
  Ô nội dung vi | en, nút "Chép chữ mặc định để sửa", nút "Xem trước", "Về mặc định"
```

## File
| File | Việc |
|---|---|
| `lib/rich-lines.ts` + spec (mới) | Đổi văn bản thành khối: đoạn, đề mục, danh sách, link an toàn |
| `features/site/rich-text.tsx` (mới) | Vẽ các khối bằng component Astryx |
| `features/site/info-page.tsx` | Dùng `rich-text`, cho phép Miễn trừ trách nhiệm, luôn nối phần cookie, hiện ngày sửa thật |
| `content/info-pages.ts` | Hàm xuất chữ mặc định ra văn bản cho admin chép |
| `features/site/navigation.ts` + spec (mới) | Ghép cấu hình với mục có sẵn thành link theo ngôn ngữ, bảo đảm mục bắt buộc |
| `public-side-nav.tsx`, `site-nav.tsx`, `site-header.tsx`, `site-footer.tsx` | Nhận danh sách link, bỏ phần viết cứng |
| `features/admin/site/navigation-tab.tsx`, `link-list.tsx`, `link-dialog.tsx` (mới) | Tab mới |
| `features/admin/site/page-editor.tsx`, `copy.ts` | Chép chữ mặc định, xem trước, cảnh báo khi người khác vừa sửa |

## Các bước
1. **Sửa lỗi nội dung** (`rich-lines`, `rich-text`) và thêm trang Miễn trừ trách nhiệm. Commit.
2. Chép chữ mặc định, xem trước, về mặc định. Commit.
3. Trang công khai đọc menu và footer từ API; chưa cấu hình thì giống hệt hôm nay. Commit.
4. Tab "Menu và chân trang". Commit.
5. Cập nhật `docs/FRONTEND.md` và e2e.

## Xong khi
- Chưa sửa gì thì sidebar và footer giống hệt hiện tại.
- Đổi tên, ẩn, kéo một mục rồi lưu: sidebar, menu điện thoại và footer đổi theo ở cả vi và en.
- Gọi API bỏ link Chính sách quyền riêng tư: bị từ chối.
- `## Tiêu đề` hiện thành đề mục. `<script>` hiện thành chữ. Link `javascript:` bị bỏ.
- Hai người cùng sửa: người lưu sau nhận cảnh báo, không ghi đè im lặng.
- 375px không cuộn ngang khi tên mục dài.

## Khác với thiết kế ban đầu
- Footer tối đa 4 cột, không phải 3, để thêm được một cột riêng cạnh ba cột có sẵn.
- Tab menu không có khung xem trước. Lưu xong thì trang công khai đổi trong khoảng một phút.
- Trên máy tính, footer ẩn nên các trang thông tin và liên kết riêng của footer hiện ở cuối sidebar. Miễn trừ trách nhiệm nay cũng hiện ở đó.
- Trang chưa có nội dung ở một ngôn ngữ thì dùng chữ mặc định của ngôn ngữ đó, không lấy chữ của ngôn ngữ kia.
- Tên file: `shared/rich-text/parse.ts`, `ui/rich-text.tsx`, `admin/site/name-dialog.tsx`, `footer-column-card.tsx`, `page-body.tsx`.

## Ngoài phạm vi
Tạo trang mới có đường dẫn riêng (blog là plan 15), trình soạn thảo WYSIWYG, sửa màu và bố cục.
