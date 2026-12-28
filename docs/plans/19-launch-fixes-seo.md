# 19. Sửa lỗi sau khi lên codehunt.online và chuẩn bị nộp sitemap

Ngày: 2026-12-28. Phạm vi: frontend và backend.
Mục tiêu: sửa hết lỗi chủ dự án báo; Google chỉ thấy những trang đầy đủ, đúng ngôn ngữ; sau đó mới nộp sitemap.

## 0. Lỗi đã thấy và nguyên nhân gốc

Kiểm tra trên site thật bằng curl (UA trình duyệt), đọc ISR cache trong container web, đọc database production và đọc code.

| # | Triệu chứng | Nguyên nhân gốc |
|---|---|---|
| A1 | `/en/trending` trống ("Nothing here yet") | Lúc `next build` không có API, nên các trang `[locale]/*` được prerender với dữ liệu rỗng. Sau mỗi lần deploy, web phục vụ bản rỗng đó tới khi có người vào trang sau 300 giây và Next dựng lại. Trang đã tự đầy lúc 12:23, sau deploy 12:11. API có 43 game trending. |
| A2 | Ở `/vi` sidebar mất "Thể loại / Chủ đề / Hệ game"; footer ghi "© 2026 CodeHunt" lúc có lúc không | Cùng nguyên nhân A1. Bản build không có danh sách game nên `hubGroups` rỗng, còn `getSite` lấy giá trị mặc định (tên lấy từ env `CodeHunt`, menu dựng sẵn). Bản dựng lại thì lấy tên trong DB (`GiftCode Hub`). Lúc điều tra, `/vi`, `/vi/about`, `/en/about` vẫn là bản build. |
| A3 | `sitemap.xml` chỉ có 18 URL tĩnh, không có trang game hay hub nào | Cùng nguyên nhân A1: `sitemap.ts` được dựng lúc build (`revalidate = 3600`), khi đó `getSitemap()` và `getAllGames()` đều trả rỗng. **Nộp sitemap lúc này thì Google chỉ biết 18 trang.** |
| A4 | Khi API lỗi lúc chạy, trang vẫn được cache ở dạng rỗng | `getSite` bắt lỗi rồi trả giá trị mặc định thay vì ném lỗi. ISR vì thế lưu một trang hỏng suốt 300 giây, thay vì giữ bản tốt trước đó. |
| B1 | `/en/games/3q-thanh-chu-tieu-dao/codes` hiện phần thưởng tiếng Việt ("Rương vàng", "Mảnh ghép tướng"…) | `giftcode_rewards.item_name` chỉ lưu một chuỗi gốc. Bảng `game_items` (có `names {en,vi}`) đang **rỗng**, và cả 4288 dòng thưởng đều có `item_id = null`. Có 898 dòng tiếng Việt thuộc 34 game VN. |
| B2 | Có "phần thưởng" thực ra là ghi chú: "Lượt rút tướng... Còn trong thời gian", "Dị Thú... Giới hạn" | Dữ liệu nhập tay bị cắt sai: phần ghi chú hạn dùng bị dán vào tên vật phẩm. |
| B3 | Trang EN của game VN vẫn được index, dù gần như toàn bộ là tiếng Việt | Sitemap và hreflang coi "có bản dịch `en`" là đủ, mà bản dịch đó chỉ có tên và mô tả. |
| C1 | "Thể loại" và "Chủ đề" lặp nhau | `categories` là một danh sách phẳng 47 mục, trộn lẫn **thể loại** (rpg, action), **chủ đề** (anime, fantasy, martial-arts), **kiểu chơi** (gacha, idle), **hệ** (roblox, trùng với `ecosystem`) và các từ đồng nghĩa (simulation/simulator, rpg/roleplay, building/city-builder). Cách chia theme hiện viết cứng ở `src/lib/hubs.ts` (`THEMES`). Thẻ game lấy category đầu tiên theo bảng chữ cái, nên "Anime", "Fantasy" bị hiện như thể loại. Bộ lọc "Type" ở `/games` gộp tất cả. |
| C2 | Trang game ghi "Casual, Idle, RPG" | Cùng nguyên nhân C1: không có thể loại chính. |
| D1 | Thẻ code trên trang game có một khoảng trắng lớn bên phải (ảnh 1) | `CodeRows` dùng `Grid columns={{minWidth:280,max:2}}` trong một `Card`. Chỉ có một code thì nửa phải bỏ trống, còn nút hành động đứng giữa thẻ. |
| D2 | Phần "About …" là một khối trắng không viền, lệch kiểu với các Card khác; "What you can get" lặp đúng phần thưởng của code duy nhất | `Block` ở trang game khác kiểu `Card`. `topRewards` vẫn hiện khi chỉ có 1–2 code. |
| D3 | Trang Trending có dữ liệu nhưng chỉ là lưới thẻ, không nói vì sao game đó hot | Không có thứ hạng, không có số code mới trong 7 ngày, không có lời dẫn. Cờ `is_trending` do admin bật tay. |
| E1 | Footer và JSON-LD ghi "GiftCode Hub"; email `contact@example.com`; tên vận hành "GiftCode Hub Team" | Dữ liệu `site_profile` và phần ghi đè `site_pages.about` lấy từ bản dev. `env.ts` cũng mặc định `GiftCode Hub`. |
| E2 | Meta description "1 Wuthering Waves codes" | Chuỗi i18n không xử lý số ít và số nhiều. |

Phần SEO đã ổn, giữ nguyên:
- canonical, hreflang vi/en/x-default;
- `og:*`, twitter card;
- JSON-LD BreadcrumbList, WebPage, VideoGame;
- một `<h1>` mỗi trang;
- `/games/{slug}` trả 308 sang `/codes`, slug sai trả 404;
- robots chặn bot AI và cho Googlebot vào.

## 1. Giai đoạn 1: dữ liệu đúng ngay từ lần tải đầu tiên (chặn nộp sitemap)

**1.1 Bỏ prerender lúc build** (`frontend`)
- Xóa `generateStaticParams` ở `src/app/[locale]/layout.tsx` và `latest/feed.xml/route.ts`. Trang được dựng lần đầu khi có request, rồi cache bằng ISR với `revalidate` như hiện tại. `dynamicParams` giữ mặc định `true`, `proxy.ts` vẫn chặn locale lạ.
- `sitemap.ts`, `robots.ts`, `og.png`: thêm `export const dynamic = 'force-dynamic'`. Dữ liệu vẫn được cache qua fetch cache (`revalidate 3600`), nên mỗi request không gọi API.
- Xóa nhánh `NEXT_PHASE === 'phase-production-build'` trong `shared/api/public/http.ts`, vì sau thay đổi này build không gọi API nữa. Nếu còn trang nào gọi API lúc build, build sẽ báo lỗi ngay.

**1.2 Lỗi API không được thành trang rỗng trong cache** (A4)
- `getSite`: chỉ dùng giá trị mặc định khi API trả 404. Lỗi mạng hoặc 5xx thì ném lỗi, để Next giữ bản tốt trước đó và hiện `error.tsx` nếu chưa có bản nào.
- Thêm test: `getSite` ném lỗi khi gặp 500.

**1.3 Deploy tự làm ấm trang và chặn bản hỏng** (`backend/deploy/betel/deploy.sh`)
- Sau `up`, tải lần lượt: `/sitemap.xml`, mọi URL trong đó (giới hạn 4 request song song), rồi `/vi` và `/en`.
- Health check mới, sai một điều là deploy thất bại và in hướng dẫn rollback:
  - sitemap có ít nhất 300 `<url>`;
  - `/en/trending` có ít nhất 1 link `/games/`;
  - `/vi` có chữ "Thể loại";
  - footer có đúng tên site trong DB.

**1.4 Dữ liệu site** (E1, kèm yêu cầu của chủ dự án)
- `site_profile`:
  - `site_name = CodeHunt`
  - `operator_name = CodeHunt`
  - `contact_email = oicai107@gmail.com`
  - `tagline` vi/en viết lại cho CodeHunt.
- `site_pages.about`: xóa tiêu đề "Giới thiệu GiftCode Hub…" để dùng nội dung dựng sẵn, hoặc ghi lại theo 1.5.
- `env.ts`: mặc định `CodeHunt`. Dọn các fixture test còn "GiftCode Hub".
- Grep cả hai repo để không còn `example.com`, trừ test và fixture có chủ đích.

**1.5 Viết lại nội dung thật cho 5 trang thông tin** (`src/content/info-pages.ts`, vi và en)
- **Giới thiệu:** CodeHunt là gì, ai vận hành, code lấy từ đâu (kênh chính thức của nhà phát hành: livestream, fanpage, Discord do người chơi gửi, rồi admin duyệt), cách đánh trạng thái (còn dùng, có thể hết hạn sau 30 ngày, hết hạn), cách người dùng báo code hết hạn, cam kết không hỏi tài khoản game.
- **Liên hệ:** email `oicai107@gmail.com`, thời gian trả lời, những việc nên liên hệ (gửi code, báo sai, yêu cầu gỡ nội dung hay bản quyền, quảng cáo), những việc không hỗ trợ (nạp tiền, khôi phục tài khoản game).
- **Chính sách quyền riêng tư:** dữ liệu thật sự thu (lượt xem ẩn danh băm IP bằng `HASH_SALT`, cookie `lang` và theme, phiếu báo code; không có tài khoản người dùng). Đoạn Google AdSense/GA chỉ hiện khi có cấu hình (giữ logic `TOOLS` hiện có). Thời gian lưu, quyền xóa, liên hệ.
- **Điều khoản:** site không chính thức; code do nhà phát hành cung cấp, có thể hết hạn; cấm thu thập tự động (khớp bot guard và ADR 0012); nội dung người dùng gửi; giới hạn trách nhiệm; luật áp dụng Việt Nam.
- **Miễn trừ trách nhiệm:** tên và logo game thuộc chủ sở hữu; không liên kết với nhà phát hành; quảng cáo và tài trợ luôn được gắn nhãn; thời hạn gỡ nội dung (giữ hằng số hiện có).
- Đổi `INFO_UPDATED` thành ngày phát hành bản này. Test `info-pages.spec.ts` kiểm thêm: không còn "example", có `oicai107@gmail.com` khi được truyền vào.
- Chủ dự án duyệt câu chữ trước khi deploy, vì đây là văn bản pháp lý gắn với AdSense.

## 2. Giai đoạn 2: trang EN đúng ngôn ngữ (B1–B3)

**2.1 Tách ghi chú khỏi tên vật phẩm** (B2). Đây là một migration dữ liệu kèm script kiểm tra:
- Mẫu `... Còn trong thời gian`, `... Giới hạn thời gian`, `... Giới hạn`: cắt phần đuôi, chuyển nghĩa sang `giftcodes.min_requirements` hoặc ghi chú hạn dùng, rồi sửa tên vật phẩm.
- In danh sách dòng bị đổi để chủ dự án xem trước.

**2.2 Danh mục vật phẩm có hai ngôn ngữ**
- Với mỗi game, gom các `item_name` khác nhau (khoảng vài nghìn) thành `game_items(key, names{vi,en}, category)`, rồi gắn `giftcode_rewards.item_id`.
- Game quốc tế: tên gốc là tiếng Anh, `names.vi` để trống thì dùng tiếng Anh (vật phẩm game thường giữ tên gốc).
- 34 game VN: dịch 898 dòng sang tiếng Anh. Chủ dự án duyệt file CSV `game, vi, en`, rồi script nhập vào.
- API public trả `itemName` theo `locale`: ưu tiên `items.names[locale]`, sau đó `item_name` gốc. Admin sửa được tên hai ngôn ngữ ở màn vật phẩm (`item_locked` đã có).

**2.3 Quy tắc locale nào được index** (B3), tính ở backend trong `getSitemap`:
- Một locale của game được index khi có mô tả bằng locale đó **và** ít nhất 90% dòng thưởng của code còn dùng có tên bằng locale đó.
- Không đạt thì trang locale đó có `robots: noindex, follow`; sitemap và hreflang bỏ locale đó; `x-default` trỏ về locale đạt.
- Trang vẫn mở được cho người dùng.
- Test ở backend (`sitemap` service) và frontend (`gameMeta`).

## 3. Giai đoạn 3: phân loại game không trùng lặp (C1–C2)

**3.1 Schema** (backend, migration mới)
- `categories.kind`: `genre | theme | mode`.
  - genre: rpg, action, strategy…
  - theme: anime, fantasy, martial-arts, sci-fi, historical, horror
  - mode: gacha, idle, open-world…
- `game_categories.is_primary`: đúng một genre chính mỗi game.

**3.2 Gộp mục trùng nghĩa**, có redirect 301 qua `slug_redirects` cho URL hub:
- simulator → simulation
- building → city-builder
- roleplay → rpg (chỉ với game không phải Roblox; Roblox roleplay giữ là genre riêng)
- bỏ category `roblox` vì trùng với `ecosystem=roblox`

**3.3 API và frontend**
- Taxonomy trả `kind`; card trả `primaryGenre`.
- Xóa `THEMES` viết cứng trong `hubs.ts`; nhóm sidebar lấy theo `kind`.
- Thẻ game và tiêu đề trang game hiện `primaryGenre`, thêm theme làm tag phụ ("Nhập vai · Anime").
- `/games` có hai bộ lọc riêng "Thể loại" và "Chủ đề".
- Trang hub theme có lời dẫn riêng ("Game anime có giftcode") khác hub genre.
- Admin: màn sửa game chọn genre chính và tag theme; màn category có cột kind.

**3.4 Dữ liệu:** script gán `is_primary` theo thứ tự hiện có (bỏ qua theme và mode), in ra các game cần người xem lại.

## 4. Giai đoạn 4: thiết kế lại (D1–D3)

Theo `frontend-architecture`: bắt đầu từ `astryx build`/`template`, Tailwind chỉ cho bố cục, Text/Heading cho chữ.

**4.1 Dòng code trên trang game**
- Một cột trên trang game: mỗi code một dòng, không chia hai cột.
- Hàng trên: mã code (mono, cỡ lớn hơn), bên phải là Copy cùng thích/báo hết hạn.
- Hàng dưới: phần thưởng dạng chuỗi gọn `Astrite ×50 · Shell Credit ×10.000 · …`, tối đa 2 dòng, quá thì có "+3 vật phẩm" mở rộng.
- Ghi chú hạn dùng và tỉ lệ dùng được nằm ở góc phải hàng dưới.
- Trang trộn nhiều game (latest, home) vẫn giữ hai cột.
- Nhãn nhóm "Reward known · 1" đổi thành "Có phần thưởng (1)" / "Chỉ có mã (n)". Chỉ hiện khi có cả hai nhóm.

**4.2 Phần giới thiệu game**
- Dùng cùng kiểu Card với các khối khác (viền và bo góc như thẻ code).
- "Thưởng thường gặp" chỉ hiện khi có ít nhất 3 code còn dùng; tính trên các code đó, xếp theo số lần xuất hiện.
- Thêm dòng thông tin ngắn: nhà phát hành, nền tảng, nút trang nhập code chính thức nếu có.

**4.3 Trang Trending**
- Lời dẫn, rồi danh sách xếp hạng (List/Item): số thứ tự, icon game, tên, genre chính, "n code còn dùng", "+k code tuần này", code mới nhất kèm nút Copy.
- Dưới cùng là lưới "Cũng đang được tìm".
- Dữ liệu: backend thêm `newCodes7d`, `latestCode` vào card trending.
- Thứ hạng tính từ `popularity_score` cộng hoạt động code 7 ngày. Cờ `is_trending` vẫn để admin ghim lên đầu.
- Trạng thái rỗng thì gợi ý `/latest` thay vì "Nothing here yet".

**4.4 Ảnh, slider và chuyển động** (chủ dự án yêu cầu 2026-12-28)
- **Trang game:** banner trên cùng thành slider gồm ảnh bìa và các ảnh trong `games.screenshots`. Có nút trước/sau, chấm chỉ vị trí, vuốt được trên điện thoại, tự chuyển 6 giây một lần. Dừng tự chuyển khi rê chuột hoặc khi bật `prefers-reduced-motion`. Ảnh đầu tiên tải ưu tiên (LCP), các ảnh sau tải lười.
- **Trang chủ:** khối spotlight dạng carousel kiểu Epic Store, đã có `home_spotlights`. Thêm hàng ảnh nhỏ để chọn và thanh tiến trình tự chuyển.
- **Trending:** mỗi dòng có ảnh bìa nhỏ. Ba game đầu có thẻ lớn có ảnh.
- **Chuyển động:** hiện dần khi cuộn tới, nhấn nút Copy thì có phản hồi (đổi icon, rung nhẹ), chuyển tab mượt. Mọi chuyển động dùng token duration của Astryx và tắt khi bật `prefers-reduced-motion`. Phần tử có `reveal` không đồng thời là phần tử di chuyển khi rê chuột.
- Tìm component có sẵn trước (`astryx search carousel`), không tự viết khi Astryx đã có. Code ở đâu vẫn hiện được mà không phải cuộn ở khổ 375×667, nên slider trên điện thoại thấp hơn trên desktop.

**4.5 Kiểm tra giao diện:** ảnh 375 và 1440px, sáng và tối, cho trang game có 1 code, có 18 code, game VN ở `/en`, trang trending; `astryx doctor --built` đạt.

## 5. Giai đoạn 5: hoàn thiện SEO trước khi nộp

- **Số ít và số nhiều:** `Intl.PluralRules` cho chuỗi có `{n}` ("1 code", "18 codes").
- **Biến thể trang game:**
  - `?status=expired`, `?q=`, `?cat=`, `?page>1`: canonical về URL gốc, thêm `noindex, follow` cho `q` và `cat`.
  - `/search`: `noindex, follow`, bỏ khỏi sitemap.
  - Kiểm tra lại khi sửa.
- **Sitemap:**
  - Mọi URL có `lastmod` thật: trang game lấy `content_updated_at`, hub lấy game mới nhất trong hub.
  - Trang tĩnh lấy `INFO_UPDATED`, không lấy giờ build.
  - Mỗi trang game có `xhtml:link` alternates. Hub cũng có alternates.
  - Dự kiến khoảng 396 trang game, khoảng 80 hub và 18 trang tĩnh (con số thật phụ thuộc 2.3).
- **JSON-LD:**
  - `WebSite.name = CodeHunt` và `Organization` (tên, logo, email liên hệ) ở trang chủ.
  - Trang game thêm `ItemList` các code còn dùng; giữ `VideoGame`.
  - Kiểm bằng Rich Results Test.
- **Bot guard:** Googlebot, Bingbot, AdsBot-Google, Google-InspectionTool và Mediapartners-Google không bao giờ bị 403. Có test UA; xác minh bằng URL Inspection trong Search Console.
- **Tốc độ:** Lighthouse mobile cho `/vi`, một trang game, `/vi/games`. LCP dưới 2,5 giây, CLS dưới 0,1; ảnh bìa có `sizes` đúng.
- **Ảnh og:** `/og/game/...` trả 200 cho game VN, có font tiếng Việt.

## 6. Thứ tự làm, commit, và lúc nộp sitemap

1. **Giai đoạn 1**, gồm 1.4 và 1.5. Mỗi mục một commit theo đường dẫn, deploy, rồi chạy health check mới.
2. **Giai đoạn 5** (phần sitemap, canonical, plural, JSON-LD), deploy.
3. **Nộp sitemap:** Search Console → Sitemaps → `https://codehunt.online/sitemap.xml`. Làm tương tự ở Bing Webmaster Tools (nhập từ Search Console). Sau 2–3 ngày xem báo cáo "Trang".
4. **Giai đoạn 2:** chủ dự án duyệt CSV dịch. Game nào đạt 90% thì tự vào lại sitemap, Google đọc lại theo `lastmod`.
5. **Giai đoạn 3**, rồi **giai đoạn 4.**

Lý do: nộp sitemap sau giai đoạn 1 và 5 là đủ an toàn, vì trang chưa dịch đã `noindex`. Giai đoạn 2–4 làm nội dung tốt hơn nhưng không chặn việc index.

**Định nghĩa xong cho cả kế hoạch**
- Mọi mục trong bảng ở phần 0 đều có test hoặc health check giữ cho khỏi tái phát.
- `npm run lint && npm run typecheck && npm test && npm run build`, E2E desktop và Pixel 7 đều đạt.
- Backend: `ruff`, `mypy --strict`, `pytest` đều đạt.
- Docs cập nhật cùng code: `FRONTEND.md`, `backend/docs/DEPLOYMENT.md`, `ENVIRONMENT.md`, ADR mới cho `categories.kind`.

## 7. Chủ dự án cần quyết

1. Câu chữ 5 trang thông tin (1.5): tôi soạn, bạn duyệt.
2. Danh sách gộp category (3.2) và việc tách `kind`.
3. File CSV dịch vật phẩm game VN (2.2).
4. Ngưỡng 90% để index trang EN (2.3).
