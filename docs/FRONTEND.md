# Frontend giftcode: giao diện, luồng và quy tắc

Ngày: 2026-12-22. Quyết định: [ADR 0008](../../backend/docs/decisions/0008-ui-astryx-tailwind.md) (Astryx + Tailwind), [ADR 0010](../../backend/docs/decisions/0010-api-contract-for-new-ui.md) (API theo UI mới), [ADR 0011](../../backend/docs/decisions/0011-two-repos-npm.md) (repo `frontend/` dùng npm). Quy tắc viết code ngắn gọn cho agent nằm ở `frontend/.claude/skills/frontend-architecture/SKILL.md`; tài liệu này giải thích vì sao và mô tả luồng.

## 1. Người dùng và mục tiêu

- **Đối tượng chính:** game thủ Việt Nam chơi game anime trên điện thoại. Họ vào trang để copy code thật nhanh. Song ngữ vi/en.
- **Doanh thu:** quảng cáo hiển thị. Vì vậy cần SEO tốt, trang nhanh, và quảng cáo không làm phiền việc copy code.
- **Admin:** người duyệt code. Họ cần màn hình dày thông tin, đọc nhanh, thao tác hàng loạt.

## 2. Nền tảng giao diện

| Mảng | Chọn |
| --- | --- |
| Framework | Next.js 16 App Router, next-intl, npm |
| Component | Astryx (`@astryxdesign/core`, `theme-neutral`). Mọi control dùng component Astryx; `src/ui/` chỉ chứa thứ Astryx không có. |
| Bố cục | Tailwind v4, thứ tự layer giống Trellis: `@layer reset, theme, base, astryx-base, astryx-theme, components, utilities;` |
| Màu | Token ngữ nghĩa trong `tokens.css` (sáng và tối). `@theme { --color-*: initial; }` bỏ bảng màu mặc định. Lint cấm mã màu, class bảng màu và giá trị tùy ý. |
| Font | Inter (latin, vietnamese) cho chữ, JetBrains Mono cho mã code, nạp qua `next/font` |
| Icon | lucide qua `src/ui/icons` |
| Tham chiếu | Trellis web (`~/Documents/projects/trellis-lms/trellis-web`, chỉ đọc, không đụng cổng 3210): `AGENTS.md`, `docs/guide/astryx-ui.md`, `docs/guide/design-tokens.md` |

Trước khi dựng màn hình mới: chạy `npx astryx build "<ý tưởng>"`, rồi `npx astryx template <tên>`, và đọc props bằng `npx astryx component <Tên>`.

## 2b. Astryx trước, Tailwind sau (chủ dự án chê "UI quá slop, không hề phải astryx design system", 2026-12-22)

Bản dựng đầu dùng component Astryx nhưng tự vẽ phần còn lại bằng `div` và class Tailwind, kèm các màu tự chế: ruy-băng "MỚI" hồng, chip vật phẩm màu hổ phách, banner gradient tối, chữ xanh/vàng/đỏ tùy ý, hiệu ứng xuất hiện lần lượt. Kết quả trông như một UI tự chế khoác vài nút Astryx. Từ nay:

1. **Bắt đầu từ Astryx:** mỗi trang chạy `npx astryx build "<ý tưởng>"`, rồi `npx astryx template <tên>`, giữ khung, `gap` và `padding` của template. Trước khi tự viết khối nào, tìm trong `npx astryx component --list` và `npx astryx search "<nhu cầu>"`.
2. **Chữ chỉ qua component Astryx** (`Text`, `Heading` hoặc thứ tương đương mà CLI liệt kê), theo thang chữ của theme. Trong `features/` và `app/` cấm các class `text-<cỡ>`, `font-<độ đậm>`, `tracking-*`, `uppercase`.
3. **Màu:**
   - theme neutral, một màu thương hiệu duy nhất cho hành động chính và focus;
   - trạng thái chỉ qua `variant` của `Badge` (`success`, `warning`, `error`, `neutral`, `info`);
   - không tự chế màu (`--hot`, chip tô màu theo loại), không gradient, không bóng, không ruy-băng, không chữ màu để biểu thị mức độ.
4. **Tailwind chỉ dùng cho bố cục:** `flex`, `grid`, `gap`, `w`, `h`, `min-w-0`, các breakpoint. Không dùng `bg-*`, `border-*`, `rounded-*`, `shadow-*`, `text-*` hay `font-*` để vẽ lại thứ Astryx đã có. Khung và bề mặt lấy từ component Astryx (Card, Layout, AppShell…).
5. **Ít mà rõ:** mỗi thẻ code chỉ có mã code, nút Copy, phần thưởng (Token hoặc Badge neutral) và một dòng phụ (hạn dùng · thời gian). Nguồn, tỉ lệ dùng được và thời điểm kiểm tra đặt trong phần mở rộng hoặc Tooltip. Nút phản hồi là `ButtonGroup` hoặc `IconButton` nhỏ, `variant` ghost.
6. **Chuyển động:** chỉ dùng chuyển động sẵn có của Astryx. Bỏ stagger và rise.
7. **Kiểm tra:**
   - `npx astryx doctor --built <dir>` phải đạt;
   - lint chặn các class ở mục 2 và mục 4 trong `features/` và `app/`;
   - so ảnh chụp với Trellis (http://localhost:3210/vi, chỉ xem, không khởi động lại hay dừng server) và với bản render của template Astryx.

### 2b.1 Trang công khai theo mẫu TapTap (chủ dự án chốt 2026-12-22)

Bản phẳng hoàn toàn bị chê "nhạt". Bản thêm chip màu, đếm ngược, aurora và thẻ nghiêng 3D bị chê "rối, chả có gì đặc sắc". Chủ dự án chọn lấy TapTap (taptap.io) làm mẫu, còn dòng code thì theo Prydwen. Nguyên tắc: **cái đặc sắc là ảnh thật của game, giao diện quanh nó phải gọn**.

1. **Khung trang:** như TapTap. Desktop có thanh điều hướng dọc bên trái (`SideNav` của Astryx: trang chủ, game, code mới, đang hot; rồi mục "Khám phá" gồm ba nhóm gập được là Thể loại (mở sẵn), Chủ đề, Hệ game, mỗi nhóm tối đa 6 mục và link "Xem tất cả"; cuối là ngôn ngữ, giao diện). Owner đổi thứ tự, tên, ẩn và thêm link ở "Nội dung trang > Menu và chân trang"; `features/site/navigation.ts` đổi cấu hình đó thành link cho sidebar, menu điện thoại và footer. Trên đây là mặc định. Header có logo, ô tìm kiếm rộng ở giữa và một nút chính. Điện thoại giữ menu ở header và footer.
2. **Mặc định tối:** trang công khai mở ở chế độ tối (`publicBootScript`); người đọc chọn sáng thì giữ lựa chọn đó. Admin vẫn theo hệ điều hành.
3. **Hai lớp nền:** khung ngoài và mục bên trong luôn khác nền. Hoặc khung ngoài trong suốt trên nền trang và mỗi mục là `Card` nổi lên, hoặc khung ngoài là `Card variant="muted"` và mục bên trong là `Card` thường. Các mục cách nhau bằng khoảng trống, không dùng đường kẻ để chia một mảng nền liền.
4. **Thẻ game:** ảnh bìa 16:9 bo góc, bên dưới là tên đậm cỡ lớn với thể loại và nhà phát triển, bên phải là số code còn hạn cỡ lớn màu thương hiệu (chỗ TapTap đặt điểm số). Lưới tối đa 3 cột. Game chưa có ảnh bìa thì hiện icon lớn trên `Card` có `variant` màu, chọn theo slug.
5. **Trang chủ:** mở thẳng vào khối "Đang hot" (h1 chỉ cho trình đọc màn hình). Ảnh lớn có tên và số code đè trên lớp tối (`media-scrim` cùng `MediaTheme mode="dark"`), bên cạnh là panel xám liệt kê 5 game. Rê chuột vào mục nào thì ảnh lớn đổi theo; tự chuyển sau 6 giây, dừng khi rê chuột hoặc khi người dùng giảm chuyển động.
6. **Trang game:** ảnh bìa (ẩn trên điện thoại để code đầu tiên hiện ở 375×667), icon 80px, tên, nhà phát hành và một nút chính, rồi đến code. Không có ô thông tin game. Cột phải là panel xám bo góc: game liên quan.
7. **Dòng code:** xem mục 4.3 điểm 3. Trang game, Mới nhất, Tìm kiếm và trang chủ dùng chung `CodeRows`.
8. Các cấm của mục 2b vẫn giữ, trừ một lớp tối `media-scrim` dưới chữ đè lên ảnh (lớp này để đủ tương phản, không để trang trí): không bóng, không ruy-băng, không chuyển động trang trí, chữ chỉ qua `Text`/`Heading`, một màu thương hiệu.
9. **Chưa có:** API chưa có ảnh chụp màn hình hay video của game, nên trang game chưa có dải ảnh nhỏ như TapTap.

## 3. Admin

- **Khung:** AppShell + SideNav của Astryx.
  - Thanh bên cao hết màn hình, menu chia nhóm có icon, thu gọn trên điện thoại.
  - Thanh trên có breadcrumb, ô tìm kiếm và menu người dùng.
  - **Nội dung chiếm toàn bộ chiều rộng** (không có `max-w`), lề hai bên đều nhau.
- **Chữ:** dùng một thang cỡ cố định: tiêu đề trang, tiêu đề mục, chữ trong bảng 14px, chữ phụ 12–13px. Số dùng `tabular-nums`.
- **Dashboard:** dựng từ `astryx template dashboard`, lấp kín khổ 1280–1920px, không để khoảng trống lớn. Gồm:
  - hàng số liệu chính: code chờ duyệt, code còn dùng được, code mới trong 24 giờ, nguồn đang lỗi, cảnh báo đang mở;
  - biểu đồ số code theo thời gian (7, 30 hoặc 90 ngày);
  - bảng "Cần duyệt" có thao tác nhanh;
  - tình trạng nguồn: lần đồng bộ cuối, trạng thái, lần chạy kế tiếp;
  - hoạt động gần đây.
  
  Chỉ hiện số liệu API thật sự trả về.
- **Bảng:** dùng Table của Astryx.
  - Dòng tiêu đề cố định khi cuộn, chiều cao dòng gọn nhưng dễ đọc, đổi màu khi rê chuột.
  - Số căn phải. Badge trạng thái cùng một màu cho mỗi trạng thái ở mọi bảng.
  - Thời gian dạng tương đối, rê chuột hiện thời điểm chính xác. Chữ dài thì cắt và có `title`.
  - Thao tác theo dòng nằm trong DropdownMenu. Chọn nhiều dòng để duyệt hoặc từ chối hàng loạt.
  - Có thanh lọc, phân trang, EmptyState, Skeleton.
  - Trên điện thoại, bảng cuộn ngang bên trong khung của nó, trang không bị cuộn ngang.
- **Form:** control của Astryx, có nhãn, chữ hướng dẫn và lỗi ngay tại trường. Bố cục theo mẫu settings.
- **Nội dung:** viết theo việc người duyệt cần làm, giống `docs/guide/admin-ui-content.md` của Trellis. Chi tiết kỹ thuật đặt trong mục thu gọn.

## 4. Trang công khai

### 4.1 Luồng chính: từ tìm game đến copy code

```
Trang chủ / Google ─▶ Danh sách game (tìm, lọc) ─▶ Trang game ─▶ Copy code ─▶ "Mở trang nhập code"
```

### 4.2 Danh sách game `/[locale]/games`
- Ô tìm kiếm, lọc theo nền tảng, lọc theo thể loại, nút bật "Có code mới", sắp xếp (phổ biến, mới cập nhật, A–Z).
- Phân trang có số trang, 24 game mỗi trang. Trạng thái nằm trên URL.
- Thẻ game: ảnh bìa, icon, tên, badge số code còn dùng được, thời điểm có code mới gần nhất.
- Hiện Skeleton khi đang tải. Trên điện thoại, bộ lọc mở dạng bảng trượt từ dưới lên.

### 4.3 Trang game `/[locale]/games/[slug]` (giữ các URL hiện có)
1. **Phần đầu trang:**
   - ảnh bìa làm nền, phủ lớp tối, chữ dùng `text-on-overlay`;
   - icon, tên, nhà phát hành, nền tảng;
   - số code còn dùng được;
   - một nút chính mở trang nhập code chính thức, chỉ hiện khi game có trang đó (`rel="noopener nofollow"`).
   
   Trên điện thoại phần này gọn, để **code đầu tiên hiện ra mà không phải cuộn ở khổ 375×667**.
2. **Thanh công cụ dính trên đầu trang khi cuộn:**
   - tab Còn dùng được (kèm số) / Hết hạn / Tất cả;
   - ô tìm theo code hoặc phần thưởng, tìm phía server;
   - chip lọc theo loại vật phẩm, ẩn khi không có dữ liệu;
   - sắp xếp: mới nhất hoặc sắp hết hạn.
   
   Mọi trạng thái nằm trên URL (`?status=&q=&sort=&page=`), nên nút Back hoạt động đúng và chia sẻ link được.
3. **Danh sách code chia hai nhóm:** "Đã biết phần thưởng" xếp trước, rồi "Chưa rõ phần thưởng". Mỗi nhóm là một `Card`, mỗi code một dòng (`features/site/code-line.tsx`):
   - bên trái: mã code cỡ `sm` (JetBrains Mono), dưới là phần thưởng và hạn dùng bằng chữ phụ, chỉ hiện khi biết. Mã dài chỉ xuống dòng sau dấu `_`;
   - bên phải: hai icon "Dùng được", "Báo hết hạn", rồi nút Sao chép;
   - không ghi giờ đăng hay nhãn "Mới", vì `publishedAt` là lúc mình thêm code chứ không phải lúc game ra code.
   
   Bấm Sao chép thì hiện toast kèm nút "Mở trang nhập code" (nếu game có trang nhập code).
4. **Phân trang:**
   - Mọi tab 20 code mỗi trang, có số trang ở cả điện thoại lẫn máy tính. Số trang là link thật.
   - Số ở tiêu đề nhóm phần thưởng đếm mọi trang, không chỉ trang đang xem.
5. **SEO cho trang lọc:** `rel=canonical` trỏ về trang chưa lọc. Trang có `q` hoặc `page` > 1 đặt `noindex,follow`.
   - 2027-01-02: owner decision — every published game page is indexed, even with no live codes (trang `?page=N` hợp lệ vẫn được index như trước).
6. **Cuối trang:** ngay dưới danh sách là một dòng tóm tắt tính từ dữ liệu code (đặt trên đầu trang thì code đầu tiên bị đẩy khỏi khổ 375×667), rồi code đã hết hạn (đóng sẵn), lịch sử cập nhật (ẩn khi không có mốc nào trong 120 ngày), giới thiệu (mô tả, tên gọi khác, code theo phần thưởng khi còn từ 3 code). **Không có** cách nhập code, hướng dẫn, câu hỏi thường gặp hay xử lý lỗi (chủ dự án quyết định 2026-12-23: người tìm code đã biết cách nhập).
7. **Trạng thái rỗng:**
   - Không có code còn dùng được: "Chưa có code mới, xem code đã hết hạn".
   - Tìm không ra: nút xoá bộ lọc.

### 4.4 Quảng cáo
- Một ô quảng cáo sau danh sách code còn dùng được, và một ô ở cột bên khi màn hình từ 1280px.
- Không đặt quảng cáo giữa các code còn dùng được.
- Quảng cáo cách nút Copy ít nhất 32px.
- Trang không có code thì không có quảng cáo.
- Owner kéo banner giữa các ô có sẵn ở màn Quảng cáo trên bản xem trước trang thật (`features/admin/ads/live-preview.tsx`; màn hình hẹp dùng sơ đồ `slot-outline.tsx`). Thêm một ô mới phải khai báo ở `ad-slots.ts`, ở trang công khai (`AdSlot` tự gắn `data-ad-spot`) và ở `ads/domain/slots.py` của backend.
- Có banner đồng ý cookie và `/ads.txt`. Thẻ Google tải cho mọi khách theo Consent Mode v2: EEA, Anh, Thuỵ Sĩ mặc định từ chối, nơi khác mặc định cho phép; lựa chọn của khách luôn thắng (`src/lib/consent-mode.ts`).

### 4.5 SEO
Metadata theo từng trang, hreflang vi/en, sitemap, JSON-LD (VideoGame, ItemList, BreadcrumbList). Trang công khai là Server Component có ISR, **không dựng sẵn lúc build** (`generateStaticParams` trả `[]`; `sitemap.xml` và `og.png` là `force-dynamic`, dữ liệu vẫn qua fetch cache): build không có API, và trang dựng rỗng từng bị phục vụ sau mỗi lần deploy (plan 19). Lỗi API khi chạy được ném ra, không đổi thành trang mặc định, để ISR giữ bản tốt trước đó. `deploy.sh` làm ấm mọi URL trong sitemap sau khi lên. Chỉ phần cần tương tác (copy, bộ lọc, đồng ý cookie, ô quảng cáo) là client component.

### 4.5b Ngôn ngữ mặc định (chủ dự án yêu cầu 2026-12-27)
Chỉ áp dụng khi địa chỉ chưa có ngôn ngữ (`/` hoặc link cũ); `/vi/...` và `/en/...` không bao giờ bị chuyển, để Google đọc được cả hai bản. Thứ tự (`lib/locale-choice.ts`, gọi từ `proxy.ts`):
1. Ngôn ngữ khách đã chọn bằng nút đổi ngôn ngữ (cookie `lang`, giữ một năm).
2. Khách ở Việt Nam thì tiếng Việt, dù trình duyệt đặt tiếng Anh. Quốc gia lấy từ header `CF-IPCountry` của Cloudflare, nên chỉ có khi site chạy sau Cloudflare.
3. Ngôn ngữ trình duyệt (`Accept-Language`), không có tiếng Việt hay tiếng Anh thì dùng tiếng Anh.

### 4.6 Ảnh
- Chỉ dùng URL do API cung cấp, qua `next/image` có khai báo kích thước. Ảnh dưới màn hình đầu tải lười.
- Không có ảnh thì dùng nền màu thương hiệu nhạt kèm chữ viết tắt.
- Không tự tạo URL ảnh, không lấy ảnh do Fandom lưu ([ADR 0012](../../backend/docs/decisions/0012-code-collection-policy.md)).

## 5. Lớp API

- **Gọi API:** mọi lời gọi HTTP chỉ nằm trong `src/shared/api/*`, mỗi tài nguyên một module.
- **Không lộ dữ liệu API thô:** dữ liệu API được đổi sang kiểu của giao diện (view type) trong `src/entities/*` hoặc `features/*/model`. Component không bao giờ thấy hình dạng API thô.
- **Trạng thái trên URL:** phân trang, lọc và sắp xếp đi qua một adapter duy nhất, nên đổi tên tham số chỉ phải sửa một file.
- **Kiểu dữ liệu:** sinh từ `../backend/openapi.json` bằng `openapi-typescript` (`npm run api:types`). `npm run api:check` báo lỗi khi kiểu bị lệch.
- **Backend:** FastAPI, hợp đồng theo [ADR 0010](../../backend/docs/decisions/0010-api-contract-for-new-ui.md). Trên máy phát triển là cổng 4020 (`API_URL`).

## 6. Chất lượng

- **Lệnh phải chạy đạt:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. E2E Playwright chạy trên desktop và Pixel 7.
- **Kiểm tra ở khổ 375px:** `document.documentElement.scrollWidth` phải đúng bằng 375, tức trang không bị cuộn ngang.
- **Truy cập:** có nhãn, focus nhìn thấy được, tương phản đạt AA, tôn trọng giảm chuyển động.
- **Ảnh chụp trước khi báo xong:**
  - admin ở 1440 và 1920px, sáng và tối;
  - trang công khai ở 375 và 1440px.
  
  Tự xem lại từng ảnh và sửa chỗ xấu trước khi báo.
