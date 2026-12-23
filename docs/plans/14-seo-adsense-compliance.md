# Plan 14 (frontend): SEO bền vững, sẵn sàng duyệt AdSense

Trạng thái: **đang làm** (lập 2026-12-23). Căn cứ: [nghiên cứu SEO và pháp lý](../../../backend/docs/research/seo-legal-2026-12.md). Cần BE [11](../../../backend/docs/plans/11-seo-content-compliance.md) cho mục 2 và 3.

## Đối chiếu với hiện trạng

| Gợi ý | Hiện trạng |
|---|---|
| URL cố định | ✅ `/vi/games/{slug}/codes` |
| Tháng/năm trong title | ❌ cả 100 game có `seoTitle` không tháng, đè lên title tự sinh |
| Trang nhóm game (Việt Nam, Roblox…) | ✅ `lib/hubs.ts`, có trong sitemap |
| `noindex` cho tìm kiếm, bộ lọc, phân trang | ✅ |
| Breadcrumb schema | ✅ |
| Hướng dẫn, điều kiện, xử lý lỗi | ❌ chỉ có vài bước nhập code |
| Code hết hạn trên trang chính | ⚠️ nằm ở tab `?status=expired`, tab này `noindex` |
| `dateModified` thật | ⚠️ tính cả `lastVerifiedAt` |
| Ô quảng cáo giữ chỗ | ✅ `adsense-unit.tsx` có `minHeight`; chưa có test CLS |
| Trang miễn trừ, email gỡ nội dung | ❌ chưa có |
| Hỏi trước khi tải mã Google | ✅ |

## Việc cần làm

### 1. Title có tháng/năm — ✅ xong
Đã thêm `{month}` vào `seoTitle` của 96/98 file game đang được git theo dõi (bỏ arknights và naruto-ninja-cards vì title nói về "tình trạng"). Database dev chưa import lại: chạy `uv run giftcode catalog import` để áp dụng.

Cho phép `{month}` trong `seoTitle`, thay bằng tháng của `gameModified()`. `seoTitle` không có `{month}` thì giữ nguyên như admin nhập. Cập nhật 100 `seoTitle` trong catalog. Không lấy tháng hiện tại nếu trang không có thay đổi thật.

### 2. Nội dung dưới danh sách code
Theo thứ tự: cách nhập (kèm ảnh), điều kiện, "Nhập code bị lỗi?", lịch ra code, FAQ. Khối nào không có dữ liệu thì không hiện.
- Lỗi chung (thừa khoảng trắng, sai máy chủ, code đã dùng) lấy từ i18n; chữ hoa/thường chỉ hiện khi `codesCaseSensitive`.
- Ảnh có kích thước cố định.
- Trên điện thoại, code đầu tiên vẫn phải hiện mà không cần cuộn.

### 3. Dòng xác minh
"Dùng được 2 giờ trước · 5 người báo". Không có dữ liệu thì không hiện.

### 4. Code hết hạn trên trang chính — ✅ xong
Cuối trang thêm `Collapsible` "Code đã hết hạn (N)", tối đa 50 code, nội dung có sẵn trong HTML. Link "Xem tất cả" sang tab. Không đặt quảng cáo trong khối.

### 5. `dateModified` — ✅ xong
`gameModified()` chỉ dùng `contentUpdatedAt` và `publishedAt`. Sửa `seo.spec.ts`.

### 6. Trang pháp lý — ✅ xong
Trang miễn trừ là chữ trong code (`content/info-pages.ts`), chưa sửa được ở admin. Cam kết xử lý yêu cầu gỡ: 7 ngày làm việc (`TAKEDOWN_DAYS`), chủ dự án cần xác nhận con số này.

- `/[locale]/disclaimer`: trang độc lập, không liên kết với nhà phát hành; nhãn hiệu thuộc chủ sở hữu; không bảo đảm code còn dùng; cách yêu cầu gỡ. Thêm vào footer và sitemap.
- Trang Liên hệ hiện email từ thông tin site, kèm cam kết thời gian xử lý yêu cầu gỡ.
- Cập nhật trang Giới thiệu cho đúng với cách nhập code thực tế.

### 7. Test CLS — ✅ xong
Test nằm trong `e2e/public.spec.ts`, cần `NEXT_PUBLIC_ADSENSE_CLIENT`. Web `next dev` không có biến này nên test bị bỏ qua ở đó; chạy trên bản build:
`NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-0000000000000000 npm run build && NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-0000000000000000 npx next start -p 3100`, rồi `E2E_BASE_URL=http://localhost:3100 NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-0000000000000000 npx playwright test public.spec.ts --project=mobile -g "ads:"`.

Playwright, Pixel 7, quảng cáo giả tải chậm: CLS < 0.1 và nút Sao chép không dịch chỗ.

## Thứ tự
5 → 1 → 6 → 4 → 7, rồi 2 và 3 khi BE xong. Sau đó viết nội dung cho 20 game đầu, ưu tiên nhóm `vn`, rồi mới gửi duyệt AdSense.

## Chờ chủ dự án quyết
1. **Code nguồn đã ghi hết hạn.** ✅ Đã chốt 2026-12-23: 4.680 code được trang nguồn ghi là hết hạn đã chuyển sang trạng thái `expired`, hiện ở khối mục 4.
2. **Game chưa rõ giấy phép tại Việt Nam:** vẫn đăng, hay chỉ hiện ở bản tiếng Anh, hay ẩn. Nên hỏi luật sư trước khi ra mắt.

## Chủ dự án tự làm
- Thay `contact@example.com` và tên đơn vị vận hành trong admin.
- AdSense, mục Blocking controls: chặn cờ bạc, nội dung người lớn, vay tiền.
- Hỏi cơ quan thuế khi có doanh thu.
