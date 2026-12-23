# Plan 15 (frontend): blog công khai và màn soạn bài

Trạng thái: **chưa làm** (lập 2026-12-23, chủ dự án yêu cầu). Cần BE [12](../../../backend/docs/plans/12-blog.md).

## Trang công khai (được index)
- `/[locale]/blog`: danh sách bài, 12 bài mỗi trang.
- `/[locale]/blog/[slug]`: ảnh bìa, tiêu đề, tác giả, ngày đăng và ngày sửa, mục lục khi bài có từ 3 đề mục, nội dung, thẻ các game liên quan kèm số code còn hạn, bài liên quan.
- Trang game thêm khối "Bài viết về {game}", tối đa 3 bài.
- Menu và footer có link Blog khi có ít nhất một bài đã đăng.
- Dựng bằng ISR, làm mới theo tag khi admin đăng hoặc sửa.

## SEO
- `title`, `description`, canonical, Open Graph; `hreflang` chỉ cho ngôn ngữ có bản dịch.
- Schema `BlogPosting` và `BreadcrumbList`. Ngày sửa lấy từ `contentUpdatedAt`.
- Có trong `sitemap.ts`. Trang danh sách chưa có bài thì `noindex`.
- `/admin/*` vẫn `noindex`, `no-store` và bị chặn trong `robots.ts`.

## Màn admin `/admin/posts`
- Danh sách theo mẫu `Collection`/`FilterBar`: tiêu đề, game, trạng thái, ngày đăng. Trên đầu hiện "Hôm nay: 2/4 bài".
- Trang soạn: nội dung vi/en, ảnh bìa, game liên quan, SEO, xem trước. Markdown hiện bằng `Markdown` của Astryx, cùng component với trang công khai.
- Nút Lưu nháp, Hẹn giờ, Đăng. Thiếu trường nào thì báo ngay tại trường đó. Hết lượt trong ngày thì gợi ý hẹn sang ngày mai.

## Nên viết gì
| Loại bài | Ví dụ |
|---|---|
| Cách nhập code có ảnh tự chụp | Nhập code Blox Fruits trên điện thoại |
| Sửa lỗi | Vì sao code Genshin báo không hợp lệ |
| Lịch và sự kiện | Khi nào có code livestream Honkai: Star Rail |

Không viết: bài chỉ liệt kê lại code (trùng với trang game), bài chép từ báo hay fanpage, bài viết máy móc cho đủ số lượng. Bài về game chưa rõ giấy phép tại Việt Nam không kêu gọi tải hay nạp.

## Thứ tự
1. Màn admin.
2. Trang công khai và schema.
3. Khối bài viết ở trang game, menu, sitemap.
4. E2E: soạn → đăng → thấy trên trang công khai và sitemap; bài nháp trả 404.

## Xong khi
- `npm run lint`, `typecheck`, `test`, `build`, `api:check` và e2e trên desktop, Pixel 7 đều đạt.
