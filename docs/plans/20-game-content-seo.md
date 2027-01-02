# Plan 20 — Nội dung trang game cho SEO

Trạng thái: **đã duyệt; giai đoạn 0 và A đã làm** (2027-01-01, xem mục 3b). Đã cập nhật theo số liệu Search Console 27–30/12/2026.

## 1. Hiện trạng (đo trên prod ngày 2027-01-01)

Trang game là `/[locale]/games/[slug]/codes`. Ví dụ `/vi/games/blox-fruits/codes`, đây là một trong những trang đầy đủ nhất:

- **Title:** "Code Blox Fruits mới nhất tháng 12/2026 | CodeHunt". **H1:** "Code Blox Fruits".
- **Các H2:** Danh sách code · Game liên quan · Code đã hết hạn · Giới thiệu.
- **Lượng chữ:** khoảng 560 chữ, phần lớn là menu, tên code và footer. Phần văn bản riêng của game chỉ có một đoạn giới thiệu khoảng 40 chữ.
- **JSON-LD:** có BreadcrumbList, WebPage, VideoGame, ItemList.

Dữ liệu trong DB (198 game đã xuất bản, mỗi game 2 ngôn ngữ):

| Trường | vi | en | Đang hiện trên trang? |
|---|---|---|---|
| `description` (trung bình) | 186 ký tự, 116 game dưới 200 | 175 ký tự, 131 game dưới 200 | Có (Giới thiệu) |
| `alt_names` | 198 | **28** | Không |
| `redeem_instructions` | 197 | 197 | Không (chủ dự án đã bỏ) |
| `faq` | 148 | 148 | Không (đã bỏ) |
| `guide` | 98 | 98 | Không |
| `release_pattern` | 36 | 36 | Không |
| `official_redeem_url` | 37 / 198 | | Nút đổi code |

**Vấn đề chính**
- Nội dung riêng của từng game quá mỏng. 198 trang gần như giống nhau, chỉ khác danh sách code. Đây là kiểu trang Google dễ xếp vào "Đã thu thập dữ liệu – hiện chưa được lập chỉ mục". Search Console đang có 2 trang rơi vào trạng thái này.
- Người dùng tìm bằng nhiều cách gọi khác nhau mà trang chưa phủ tới:
  - "giftcode X", "code X", "mã quà tặng X";
  - tên viết tắt, tên không dấu;
  - dạng "X codes" / "X redeem codes" ở bản tiếng Anh.
- Còn nhiều truy vấn dài mà trang không có chữ nào khớp, ví dụ "code reset chỉ số blox fruits", "code x2 exp", "code mới hôm nay", "code tháng 1/2027".

## 1b. Số liệu Search Console (27–30/12/2026, 4 ngày đầu)

37 lượt hiển thị, 0 lượt nhấp, vị trí trung bình 30,9.

| Truy vấn | Hiển thị | Vị trí | Nhận xét |
|---|---|---|---|
| codemoi | 5 | 6,6 | **Tên thương hiệu của đối thủ codemoi.net** (sửa 2027-01-01; trước đó hiểu nhầm là "code mới"). Người tìm site đó, không phải tìm mình |
| code hunt | 3 | 4,3 | Tên thương hiệu, nhưng title trang chủ không có chữ CodeHunt |
| gamehag codes | 2 | 48,5 | Người tìm một site đối thủ (Gamehag) |
| online game codes | 2 | 66 | Truy vấn chung tiếng Anh |
| code moi | 1 | 8 | Có thể là "code mới" hoặc tên đối thủ; chưa đủ dữ liệu |
| code katana simulator | 1 | 41 | Game Roblox **chưa có** trong DB |
| hunter x hunter nen survivor code | 1 | 49 | Game **chưa có**. Game này không có chỗ nhập code ([BlueStacks](https://www.bluestacks.com/blog/redeem-codes/hunterxhunter-nenxsurvivor-redeem-codes-en.html)), nên không thêm |
| code hero's ultimatum | 1 | 61 | Game **chưa có** |

- **Theo trang:** chỉ có `/en` (23 lượt hiển thị, vị trí 36) và `/vi` (14 lượt, vị trí 22,5). **Chưa trang game nào có lượt hiển thị**, vì Google mới lập chỉ mục 2 trang chủ. Các truy vấn về game đang rơi vào trang chủ nên xếp hạng thấp.
- **Theo quốc gia:** Việt Nam 15; còn lại 22 là nước ngoài (Thái Lan 5, Philippines 4, Mỹ 3, Anh 3, Ba Lan 2, Na Uy 2…). **Bản tiếng Anh quan trọng ngang bản tiếng Việt.**

**Rút ra**
1. Đã có tín hiệu cho truy vấn chung ("code mới", "code hunt") ở vị trí 4–8 nhưng không ai bấm. Title và description của trang chủ chưa chứa đúng từ người dùng gõ và chưa có tên thương hiệu.
2. Người tìm theo tên game, cả những game mình chưa có. Việc chọn game thêm vào nên dựa trên truy vấn thật.
3. Việc quan trọng nhất lúc này là để **trang game được lập chỉ mục**. Nội dung dày ở giai đoạn A/B là điều kiện cho việc đó.
4. Người dùng gõ nhiều kiểu: "code X", "X code", "X codes", có dấu và không dấu. Bản tiếng Anh nên theo dạng "X codes".

## 2. Nguyên tắc (giữ các quyết định cũ)

- **Không quay lại nội dung mẫu chung chung.** Chủ dự án đã bỏ hướng dẫn nhập code, FAQ mẫu và khung Game info vì chúng "chẳng có ý nghĩa gì". Mỗi đoạn chữ mới phải là thông tin **riêng của game đó**, hoặc được **tính từ dữ liệu code**. Đoạn nào thay tên game vào là dùng được cho game khác thì không đạt.
- Danh sách code vẫn là thứ đầu tiên người dùng thấy. Ở khổ 375×667, code đầu tiên phải hiện mà không cần cuộn. Nội dung mới nằm **dưới** danh sách code, hoặc trong phần thu gọn.
- Tôn trọng ADR 0012: không crawl Fandom, Discord, X, Facebook hay roblox.com để lấy nội dung.
- Không dùng FAQPage để mong có rich result. Từ 2023 Google chỉ hiện rich result FAQ cho trang chính phủ và y tế. FAQ chỉ đáng viết nếu câu hỏi thật sự có ích cho người đọc.

## 3. Việc cần làm

### Giai đoạn 0 — Việc nhanh theo số liệu Search Console (làm trước, khoảng 0,5 ngày)

0.1. **Title và description trang chủ**, thêm tên thương hiệu và từ khóa:
  - vi: "Code mới, giftcode game mới nhất hôm nay | CodeHunt". Description nêu số code còn hạn và số game, ví dụ "Cập nhật code mới mỗi ngày cho 198 game: Blox Fruits, …".
  - en: "Game codes & free redeem codes, updated daily | CodeHunt".
  - Giữ H1 hiện tại nếu bạn muốn; chỉ đổi `<title>` và meta.

0.2. **Title trang game bản tiếng Anh** theo dạng "[Game] Codes ([tháng năm]) – [N] working codes | CodeHunt". Bản vi giữ "Code [Game] mới nhất tháng M/YYYY", thêm "giftcode" vào description.

0.3. **JSON-LD `WebSite` + `Organization`** trên trang chủ, có `name: "CodeHunt"` và `alternateName: "Code Hunt"`, để Google hiện đúng tên site khi người dùng tìm "code hunt".

0.4. **Đẩy lập chỉ mục trang game:**
  - trang chủ và `/latest` liên kết thẳng tới các trang game có code mới (kiểm tra số liên kết thực có trong HTML);
  - mỗi ngày dùng "Yêu cầu lập chỉ mục" trong Search Console cho khoảng 10 trang game top (giới hạn của Google).

0.5. **Thêm game theo truy vấn thật.** Mỗi tuần xuất truy vấn từ Search Console. Game nào **chưa có** trong DB, có cơ chế nhập code và hợp lệ ở VN (không cờ bạc) thì đưa vào hàng đợi thêm game. Đợt đầu kiểm tra Katana Simulator và Hero's Ultimatum.

### Giai đoạn A — Code tự sinh nội dung từ dữ liệu (cả 198 game, không cần viết tay)

Dữ liệu đã có sẵn. Mọi game được hưởng ngay, và nội dung tự cập nhật khi có code mới.

1. **Tóm tắt đầu trang.** Một câu ngay dưới H1, ví dụ: "33 code Blox Fruits còn hạn, 3 code mới thêm ngày 29/12/2026. Phần thưởng chính: X2 EXP, Reset chỉ số, Beli."
   - Nguồn: số code, `created_at` mới nhất, nhóm phần thưởng.
   - Chứa đúng từ khóa người dùng gõ. Google cũng hay dùng câu kiểu này làm đoạn mô tả.
2. **Nhật ký cập nhật.** Mục "Lịch sử cập nhật" liệt kê theo ngày, ví dụ "29/12: thêm 3 code (BIGNEWS, …) · 20/12: 2 code hết hạn".
   - Lấy 5–8 mốc gần nhất. Nội dung này độc nhất, luôn mới và khớp truy vấn "code mới hôm nay".
3. **Code theo phần thưởng.** Nâng mục "Bạn nhận được gì" thành các nhóm có neo `#`, ví dụ "Code X2 EXP (14)", "Code Reset chỉ số (7)".
   - Mỗi nhóm có một câu tự sinh và liên kết tới bộ lọc tương ứng.
   - Phủ các truy vấn dài theo phần thưởng. Tận dụng catalog vật phẩm vừa import, và mở rộng catalog vật phẩm cho mọi game có phần thưởng lặp lại (làm theo thứ tự đợt ở giai đoạn B).
4. **Thống kê tần suất.** "Trung bình có code mới mỗi 9 ngày; đợt gần nhất 29/12." Con số tính từ lịch sử code. Nếu có `release_pattern` thì ghép thêm vào sau.
5. **Đặc điểm code, lấy từ trường có sẵn.**
   - "Code phân biệt chữ hoa/thường", lấy từ `codes_case_sensitive`.
   - Nơi đổi code chính thức: `official_redeem_url`, hoặc một dòng ngắn rút từ `redeem_instructions`, đặt trong phần thu gọn.
   - Mục này cần chủ dự án quyết, xem câu hỏi ở mục 6.
6. **Từ khóa và tên gọi khác.**
   - Dùng `alt_names` trong metadata và trong một dòng "Còn gọi là…".
   - Bổ sung `alt_names` tiếng Anh cho 170 game còn thiếu.
   - Description meta theo dạng: "[N] code [Game] mới nhất [tháng] + phần thưởng chính".
7. **Kỹ thuật.**
   - Trong sitemap, `lastModified` của từng game lấy theo code mới nhất của game đó (kiểm tra lại `sitemap.ts`).
   - JSON-LD `dateModified` khớp với ngày cập nhật hiện trên trang.
   - Thêm liên kết nội bộ: hub thể loại ↔ game, và "game cùng nhà phát hành".

### Giai đoạn B — Nội dung viết cho **cả 198 game** (vi + en), chia đợt theo độ ưu tiên

Mọi game đã đăng đều phải đạt chuẩn ở mục 8–10. Thứ tự làm:

| Đợt | Game | Số lượng |
|---|---|---|
| 1 | `popularity_score` cao nhất hoặc có lượt hiển thị trong Search Console | 40 |
| 2 | Còn ≥ 5 code còn hạn | khoảng 60 |
| 3 | Các game còn lại, kể cả game đang hết code, để khi có code mới là trang đã sẵn nội dung | khoảng 98 |

Chuẩn tối thiểu cho mỗi game, ở cả hai ngôn ngữ:

8. **Mở rộng `description`** lên 150–250 chữ mỗi ngôn ngữ. Nội dung phải cụ thể cho game đó:
   - game là gì;
   - phần thưởng nào từ code có giá trị, và vì sao (ví dụ: Reset chỉ số giúp đổi build);
   - nhà phát hành thường phát code vào dịp nào.
9. **`release_pattern`** cho mọi game. Hiện chỉ 36/198 game có. Game không có thông tin thật thì để trống, trang sẽ chỉ hiện con số tần suất tính từ dữ liệu.
10. **FAQ riêng cho game.** Tối đa 3 câu, và chỉ viết khi có câu trả lời thật, ví dụ "Code Blox Fruits có giới hạn cấp không?". Cần chủ dự án quyết, xem mục 6.
11. **Quy trình viết:**
    - AI soạn nháp từ nguồn được phép: trang chính thức, store, thông báo của nhà phát hành, dữ liệu code của mình.
    - Admin duyệt trong màn admin đã có, vì các trường này đã sửa được ở đó.
    - Mỗi đợt khoảng 20 game một lần duyệt. Đợt 1 khoảng 1 tuần; cả 198 game khoảng 4–5 tuần.
    - Admin có bộ lọc "game chưa đạt chuẩn" (description dưới 150 chữ, thiếu `alt_names` en) để theo dõi tiến độ tới 198/198.

### Giai đoạn C — Dọn trang mỏng và đo kết quả

12. **Trang không có code còn hạn.** 2027-01-02: owner decision — every published game page is indexed, even with no live codes. Game có ít code và mô tả ngắn thì đưa vào danh sách ưu tiên viết ở giai đoạn B.
13. **Đo hằng tuần trong Search Console** (đánh giá lớn sau 3–4 tuần):
    - số trang được lập chỉ mục;
    - lượt hiển thị và truy vấn theo từng trang game;
    - CTR của title;
    - danh sách truy vấn về game chưa có, để bổ sung hàng đợi ở mục 0.5.

    Dùng số liệu này để sửa lại title và nội dung của những game có lượt hiển thị nhưng CTR thấp.

## 3b. Đã làm (2027-01-01, chưa commit)

| Mục | Trạng thái | Ghi chú / khác so với kế hoạch |
|---|---|---|
| 0.1 Title, description trang chủ | Xong 2027-01-01 | Số game trong description là số game **đang có code**. Bản owner nhập trong admin vẫn thắng. |
| 0.2 Title en trang game | Xong 2027-01-01, **chưa có tác dụng** | Hầu hết game đã có `seoTitle` từ catalog (dạng "<tên> codes ({month})"), và `seoTitle` thắng. Cần chủ dự án quyết: xóa hay đổi `seoTitle` en trong catalog. |
| 0.3 JSON-LD WebSite + Organization | Xong 2027-01-01 | `alternateName` tách từ tên site đang cấu hình. |
| 0.4 Liên kết nội bộ | Đã đếm 2027-01-01 | Prod: `/vi` liên kết 34 trang game, `/vi/latest` 5. Không đổi trang chủ. Việc "Yêu cầu lập chỉ mục" là việc tay. |
| 0.5 Thêm game theo truy vấn | Chưa làm | Việc hằng tuần. |
| A1 Tóm tắt | Xong 2027-01-01 | Nằm **dưới danh sách code**, vì đặt trên đầu thì game tên dài bị đẩy code đầu khỏi khổ 375×667. |
| A2 Lịch sử cập nhật, A4 tần suất | Xong 2027-01-01 | Code đăng và hết hạn trong cùng một ngày (nhập code cũ) không tính. Có thêm dòng "Trang cập nhật lần cuối", bằng `dateModified`. |
| A3 Code theo phần thưởng | Xong 2027-01-01 | Bộ lọc `?q=` khớp chuỗi con, nên "EXP" cũng ra "X2 EXP". |
| A6 Tên gọi khác, description | Xong 2027-01-01 | Chưa bổ sung `alt_names` en (dữ liệu, giai đoạn B). |
| A7 Sitemap, `dateModified` | Xong 2027-01-01 | Sitemap đã lấy ngày theo từng game, không cần sửa. Liên kết hub, cùng nhà phát hành, game liên quan theo thể loại và mục "Tất cả game A–Z" ở `/games` xong 2027-01-02 (chưa commit). |
| B8 Mô tả 150–250 chữ, B9 `releasePattern`, `alt_names` en | Xong 2027-01-02 (cả 266 file) | AI soạn từ kết quả tìm kiếm và dữ liệu code, chưa mở trang nguồn. Bỏ câu hướng dẫn nhập code khỏi mô tả. `releasePattern` chỉ ghi khi có nguồn hoặc tên code có ngày. Cần owner soát các game ít thông tin (danh sách trong báo cáo phiên 2027-01-02) và các chỗ lệch nhà phát hành: X-Samkok, Thú Cưng Bão Đạn, Crystal of Atlan. Title en bỏ chữ "working". FAQ (B10) chưa làm. |
| A5 Cách nhập code, kênh chính thức | Xong 2027-01-01 (chưa commit) | Chủ dự án duyệt: chỉ chữ của riêng game, thu gọn, dưới danh sách code; thêm khối kênh phát code chính thức. Không hiện FAQ, guide, nguồn của từng code. Dòng "phân biệt hoa thường" chưa làm. |

## 4. Thay đổi code dự kiến

- **Backend:**
  - Thêm vào read model trang game công khai: `summary` (số liệu), `changelog` (các mốc cập nhật), `rewardGroups`, `releaseCadenceDays`.
  - Mỗi phần một use case trong `codes/services/public/`, theo đúng quy tắc feature folder.
  - Cập nhật OpenAPI rồi chạy `npm run api:types`.
- **Frontend:**
  - `features/game/`: thêm `game-summary.tsx`, `update-log.tsx`, `reward-groups.tsx`, mỗi file dưới 250 dòng, chỉ dùng Astryx Text/Heading.
  - Thêm i18n vi/en, dùng cú pháp số nhiều `{n|one|other}`.
  - Sửa `generateMetadata` của trang codes.
- **Dữ liệu:** bổ sung `alt_names` tiếng Anh, `description` và `release_pattern` cho cả 198 game, qua catalog `data/catalog` hoặc màn admin.
- **Admin:** bộ lọc "chưa đạt chuẩn nội dung" trên danh sách game.
- **Test:**
  - pytest cho các use case mới;
  - vitest cho phần chữ tự sinh, gồm số nhiều và trường hợp không có dữ liệu thì ẩn mục;
  - kiểm tra giao diện ở 375 và 1440.

## 5. Thứ tự và ước lượng

| Bước | Việc | Ước lượng |
|---|---|---|
| 0 | Title/meta trang chủ, title en, JSON-LD WebSite, đẩy lập chỉ mục, thêm game theo truy vấn | 0,5 ngày + việc hằng tuần |
| A1–A4 | Tóm tắt, nhật ký, nhóm phần thưởng, tần suất | 1–1,5 ngày |
| A6–A7 | Metadata, alt_names, sitemap, JSON-LD | 0,5 ngày |
| A5 | Đặc điểm code / nơi đổi code (nếu được duyệt) | 0,5 ngày |
| B | Cả 198 game, 3 đợt | 4–5 tuần, song song |
| C | Đo và chọn nhóm tiếp theo | sau 3–4 tuần |

## 6. Cần chủ dự án quyết

1. **Mục 5 (nơi đổi code) và mục 10 (FAQ riêng).** Có cho hiện lại ở dạng rút gọn, riêng cho từng game, trong phần thu gọn không? Nếu không, bỏ hai mục này, và giai đoạn A vẫn làm được đầy đủ.
2. **Ai viết nội dung giai đoạn B.** AI soạn nháp rồi bạn duyệt, hay bạn tự viết?
