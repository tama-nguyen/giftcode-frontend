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

### 2. Nội dung dưới danh sách code — bỏ
Chủ dự án quyết định 2026-12-23: trang game không hiện cách nhập, hướng dẫn, FAQ, điều kiện, xử lý lỗi. Bố cục phần này đang được thiết kế lại riêng. Trường dữ liệu ở backend và admin giữ nguyên, form admin gửi lại giá trị đã lưu.

### 3. Dòng xác minh — chưa làm
"Dùng được 2 giờ trước · 5 người báo". Không có dữ liệu thì không hiện. API đã trả `lastWorkedAt` và `workedCount24h`; `code-row.tsx` đang được thiết kế lại cùng trang game.

### 4. Code hết hạn trên trang chính — ✅ xong
Cuối trang thêm `Collapsible` "Code đã hết hạn (N)", tối đa 20 code, nội dung có sẵn trong HTML. Link "Xem tất cả" sang tab. Không đặt quảng cáo trong khối.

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

## Nội dung còn thiếu
Đếm trên 98 file game được git theo dõi (2026-12-23). "Thiếu" là trống ở ít nhất một ngôn ngữ. Trang game hiện không hiện hướng dẫn, FAQ và điều kiện (quyết định 2026-12-23), nên ba dòng đó chỉ để tham khảo.

| Phần | Số game thiếu |
|---|---|
| Mô tả | 0 |
| Hướng dẫn | 50 |
| FAQ | 0 |
| Điều kiện | 69 |
| Ảnh chụp màn hình | 0 |

**Hướng dẫn** (50): aether-gazer, afk-journey, aniimo, anime-adventures, anime-cards-x, anime-champions-x, anime-nexus-rng, anime-vanguards, arknights, arknights-endfield, azur-lane, bee-swarm-simulator, bleach-brave-souls, bleach-soul-resonance, blue-archive, brown-dust-2, capybara-go, chaos-zero-nightmare, cookie-run-kingdom, dig, driving-empire, duet-night-abyss, fisch, fish-it, fruit-battlegrounds, honkai-impact-3rd, jailbreak, jujutsu-infinite, legend-of-mushroom, mongil-star-dive, one-piece-bounty-rush, peroxide, persona5-the-phantom-x, pokemon-go, project-slayers, punishing-gray-raven, raid-shadow-legends, seven-deadly-sins-grand-cross, seven-deadly-sins-origin, seven-knights-rebirth, sols-rng, star-savior, stella-sora, summoners-war, tears-of-themis, toilet-tower-defense, tower-of-god-new-world, type-soul, umamusume-pretty-derby, wuthering-waves

**Điều kiện** (69): aether-gazer, afk-journey, aniimo, anime-adventures, anime-cards-x, anime-champions-x, anime-dice, anime-nexus-rng, anime-vanguards, arknights, arknights-endfield, au-2, azur-lane, bee-swarm-simulator, blade-ball, bleach-brave-souls, bleach-soul-resonance, blue-archive, brown-dust-2, bubble-gum-simulator-infinity, capybara-go, chaos-zero-nightmare, cookie-run-kingdom, dig, driving-empire, duet-night-abyss, epic-seven, fc-mobile-vn, fisch, fish-it, fruit-battlegrounds, goddess-of-victory-nikke, grow-a-garden, honkai-impact-3rd, jailbreak, jujutsu-infinite, jujutsu-kaisen-phantom-parade, legend-of-mushroom, lien-quan-mobile, mobile-legends, mongil-star-dive, muscle-legends, naruto-ninja-cards, one-piece-bounty-rush, peroxide, persona5-the-phantom-x, pokemon-go, project-slayers, pubg-mobile, punishing-gray-raven, raid-shadow-legends, rise-of-kingdoms, seven-deadly-sins-grand-cross, seven-deadly-sins-origin, seven-knights-rebirth, shindo-life, sols-rng, standoff-2, star-savior, stella-sora, summoners-war, tears-of-themis, toilet-tower-defense, tower-of-god-new-world, trickcal-chibi-go, type-soul, umamusume-pretty-derby, whiteout-survival, wuthering-waves

## Thứ tự
5 → 1 → 6 → 4 → 7, rồi 2 và 3 khi BE xong. Sau đó viết nội dung cho 20 game đầu, ưu tiên nhóm `vn`, rồi mới gửi duyệt AdSense.

## Chờ chủ dự án quyết
1. **Code nguồn đã ghi hết hạn.** ✅ Đã chốt 2026-12-23: 4.680 code được trang nguồn ghi là hết hạn đã chuyển sang trạng thái `expired`, hiện ở khối mục 4.
2. **Game chưa rõ giấy phép tại Việt Nam:** vẫn đăng, hay chỉ hiện ở bản tiếng Anh, hay ẩn. Nên hỏi luật sư trước khi ra mắt.

## Chủ dự án tự làm
- Thay `contact@example.com` và tên đơn vị vận hành trong admin.
- AdSense, mục Blocking controls: chặn cờ bạc, nội dung người lớn, vay tiền.
- Hỏi cơ quan thuế khi có doanh thu.
