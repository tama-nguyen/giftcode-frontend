# Plan 21 — Chiến lược tăng trưởng Q1/2027

Trạng thái: **nháp, chờ chủ dự án duyệt** (2027-01-01).

**Quy tắc của tài liệu này**
- Mỗi việc ghi rõ **bằng chứng** (số liệu, nguồn, ngày đo) và **chỉ số kiểm chứng**.
- Việc nào chưa có dữ liệu chứng minh thì đánh dấu **[GT]** (giả thuyết). Giả thuyết chỉ được làm nhỏ, có hạn kiểm tra; không đủ bằng chứng thì dừng.
- Mọi con số mục tiêu là **mục tiêu phấn đấu**, không phải dự báo. Xem lại mỗi tuần theo mục 6.

## 1. Mục tiêu

Doanh thu quảng cáo ≈ **lượt xem trang × RPM** (doanh thu trên 1.000 lượt xem). Hai đòn bẩy của mình:
- **Lượt xem:** gần như toàn bộ phải đến từ Google tìm kiếm tự nhiên (SEO).
- **RPM:** phụ thuộc người xem ở nước nào và trang có được hiện quảng cáo hay không.

**Chỉ số chính (north star):** số lượt nhấp từ Google vào **trang game** mỗi tuần (Search Console, lọc trang `/games/`).

**Chỉ số phụ:**
- tỉ lệ khách có chép code (`code_copy` / lượt xem), để biết trang có ích thật;
- tỉ lệ lượt xem từ ngoài Việt Nam.

## 2. Hiện trạng đo được (2027-01-01)

| Chỉ số | Giá trị | Nguồn |
|---|---|---|
| Lượt hiển thị Google (27–30/12) | 37, 0 lượt nhấp, vị trí trung bình 30,9 | Search Console |
| Trang có lượt hiển thị | chỉ `/en` (23) và `/vi` (14); **0 trang game** | Search Console |
| Trang được lập chỉ mục | `/vi` và `/en` (kiểm tra URL); báo cáo lập chỉ mục còn ghi 0, dữ liệu ngày 28/12 | Search Console |
| Lượt hiển thị từ nước ngoài | 22/37 (Thái Lan 5, Philippines 4, Mỹ 3, Anh 3…) | Search Console |
| Truy vấn có tín hiệu | "codemoi" vị trí 6,6 (tên đối thủ codemoi.net, không phải nhu cầu của mình); "code hunt" 4,3 (tên mình); game chưa có: Katana Simulator, Hero's Ultimatum | Search Console |
| Lượt xem của người thật, 7 ngày | 13 (VN 8, FI 3, US 2); 4 trong số đó là của chủ site | analytics riêng |
| Hành động, 7 ngày | 12 `code_copy`, 11 `search`, 4 `feedback_submit` | analytics riêng |
| GA4, 7 ngày | 1 người dùng, 3 lượt xem | GA4 |
| Game đã đăng | 198 (mobile 108, VN 54, Roblox 30, HoYoverse 4, Kuro 2) | DB |
| Code "còn hạn" | 3.939, trong đó **ACTIVE 4**, còn lại **ANNOUNCED** (chưa xác minh) | DB |
| Code mới từ sau đợt nhập ngày 23/12 | 25 (28/12: 24; 31/12: 1) | DB `giftcodes.published_at` |
| Nguồn đồng bộ tự động | 7 nguồn, **1 đang bật** | DB `sources` |
| Game có kênh phát code chính thức | 158/198 | DB `game_code_channels` |

## 3. Chẩn đoán (chỉ từ số liệu trên)

1. **Chưa có trang game nào lên Google.** Mọi truy vấn về game đều rơi vào trang chủ, vị trí 41–66. Đây là nút thắt số 1 của SEO.
2. **Nguồn cung code gần như đứng yên.** Chỉ 25 code mới trong 8 ngày cho 198 game. Giá trị cốt lõi của site giftcode là code **mới và dùng được**. Nếu code không mới, nội dung dày đến đâu cũng không giữ được thứ hạng, vì các site đối thủ cập nhật hằng ngày.
3. **Trạng thái code thiếu tin cậy.** 99,9% code "còn hạn" là ANNOUNCED (chưa xác minh) từ đợt nhập hàng loạt. Title tiếng Anh mới ghi "N working codes", có thể là lời hứa sai.
4. **Công cụ đo đang mù.** GA4 chỉ thấy khoảng 1/4 lượt xem, vì thẻ chỉ tải sau khi khách bấm đồng ý cookie. AdSense cũng chỉ hiện với khách đã bấm đồng ý, nên phần lớn lượt xem không tạo doanh thu.
5. **Đã có tín hiệu quốc tế.** Hơn nửa lượt hiển thị đến từ ngoài VN, và có người tìm game Roblox mình chưa có. Tín hiệu mới từ 37 lượt hiển thị trong 4 ngày, **chưa đủ để kết luận**.

## 4. Các trụ cột, xếp theo ưu tiên

### Trụ 1 — Đo được trước đã (tuần 1)

Không đo được thì mọi quyết định sau đều là đoán.

| Việc | Bằng chứng | Chỉ số kiểm chứng | Hạn |
|---|---|---|---|
| 1.1 Consent Mode v2 theo vùng: EEA/Anh/Thuỵ Sĩ mặc định từ chối + banner; nơi khác (gồm VN) mặc định cho phép, tắt được qua "Cài đặt cookie" (chủ dự án duyệt 2027-01-01) | GA4 3 lượt xem so với 13 ở analytics riêng | GA4/analytics riêng ≥ 70% sau 7 ngày | 2027-01-08 |
| 1.2 Gửi sự kiện GA4: `copy_code` (đặt làm sự kiện quan trọng), `redeem_click`, `report_expired`, `search` | hiện chỉ có `conversion` cho Google Ads | các sự kiện hiện trong báo cáo thời gian thực | 2027-01-08 |
| 1.3 Liên kết Search Console ↔ GA4 | GA4 đang gợi ý | báo cáo "Search Console" có dữ liệu | 2027-01-03 |
| 1.4 Kiểm tra GTM không đếm trùng GA4 | GA4 đang tải trực tiếp, và GTM cũng có | 1 lượt xem = 1 `page_view` | 2027-01-03 |

### Trụ 2 — Đưa trang game lên Google (tuần 1–4)

| Việc | Bằng chứng | Chỉ số kiểm chứng | Hạn |
|---|---|---|---|
| 2.1 Nội dung riêng cho từng trang game: plan 20 giai đoạn A (**đã deploy 2027-01-01**), hướng dẫn nhập code riêng từng game và kênh chính thức (đang làm), mô tả dài hơn (plan 20 giai đoạn B) | 0 trang game có lượt hiển thị; 2 trang ở trạng thái "đã thu thập, chưa lập chỉ mục" | số trang `/games/` được lập chỉ mục | 100 trang trước 2027-01-31 |
| 2.2 Title rõ từ khoá + số code (đang review, chưa nhập lên prod) | "code hunt" (tên mình) đứng vị trí 4,3 nhưng 0 lượt nhấp; "codemoi" là tên đối thủ nên không tính | CTR của trang có vị trí ≤ 10 | ≥ 2% sau 4 tuần |
| 2.3 Yêu cầu lập chỉ mục thủ công 10 trang game mỗi ngày (giới hạn của Google), ưu tiên game có code mới | trang game chưa được lập chỉ mục | như 2.1 | hằng ngày trong 2 tuần |

### Trụ 3 — Nguồn cung code mới và đúng (tuần 1–6). Quan trọng nhất về lâu dài

| Việc | Bằng chứng | Chỉ số kiểm chứng | Hạn |
|---|---|---|---|
| 3.1 Rà lại 6 nguồn đồng bộ đang tắt: vì sao tắt, nguồn nào bật lại được mà hợp ADR 0012 | 1/7 nguồn bật; 25 code mới trong 8 ngày | số code mới mỗi tuần | ≥ 150/tuần trước 2027-01-31 |
| 3.2 Quy trình cập nhật hằng ngày cho 30 game ưu tiên (theo lượt hiển thị Search Console và `code_copy`), dùng màn "Nhập nhanh" và "Kênh code" đã có, nguồn là kênh chính thức | 158 game đã có kênh chính thức | thời gian từ lúc game phát code tới lúc lên site (đo trên mẫu 10 code mỗi tuần) | trung vị ≤ 24 giờ |
| 3.3 Làm rõ trạng thái code: ANNOUNCED khác ACTIVE thế nào trên trang, và title không ghi "working" khi code chưa xác minh | 3.935/3.939 code là ANNOUNCED | tỉ lệ báo "hết hạn" trên mỗi lần chép code | theo dõi; mục tiêu < 20% |

### Trụ 4 — Chọn game theo nhu cầu thật (hằng tuần)

| Việc | Bằng chứng | Chỉ số kiểm chứng |
|---|---|---|
| 4.1 Mỗi tuần xuất truy vấn Search Console; game chưa có, có chỗ nhập code và hợp lệ thì thêm vào | Katana Simulator, Hero's Ultimatum đã có người tìm | lượt hiển thị của game mới thêm sau 2 tuần |
| 4.2 **[GT]** Game Roblox mới ra ít đối thủ hơn các game lớn (Blox Fruits…). Thử với 10 game Roblox mới trong 2 tuần, rồi so lượt hiển thị và vị trí với 10 game lớn | mới có 2 truy vấn lẻ, chưa đủ | vị trí trung bình nhóm thử so với nhóm đối chứng; hạn 2027-01-31 |
| 4.3 **[GT]** Bản tiếng Anh mang lại RPM cao hơn. Chỉ kiểm chứng được khi có AdSense thật | 22/37 lượt hiển thị từ nước ngoài | RPM theo quốc gia trong AdSense |

### Trụ 5 — Doanh thu (sau khi trụ 1–3 chạy)

| Việc | Điều kiện bắt đầu | Chỉ số |
|---|---|---|
| 5.1 AdSense: đã xác minh ads.txt; gửi duyệt khi trang game đã có nội dung của trụ 2.1 | ≥ 50 trang game được lập chỉ mục (tránh bị từ chối vì "nội dung giá trị thấp") | được duyệt / bị từ chối kèm lý do |
| 5.2 CMP của Google cho khách châu Âu (bắt buộc nếu muốn hiện quảng cáo ở EEA) | sau 5.1 | tỉ lệ đồng ý ở EEA |
| 5.3 Nhà tài trợ / affiliate: thẻ sponsor đã có | ≥ 1.000 lượt xem/ngày | CTR thẻ sponsor |

## 5. Không làm trong quý này (và vì sao)

- **Crawl dữ liệu của site đối thủ (ví dụ codemoi.net):** robots.txt của họ ghi bảo lưu quyền (Content-Signal `use=reference`, chặn ClaudeBot/anthropic-ai). Chép cơ sở dữ liệu code của đối thủ là nội dung sao chép, rủi ro AdSense và pháp lý. Chỉ dùng danh sách **tên game** họ có (sự kiện, không phải nội dung) như tín hiệu nhu cầu, do người xem tay, rồi lấy code từ kênh chính thức.

- **Đổi cấu trúc URL:** Google vừa lập chỉ mục URL hiện tại; đổi là mất thời gian mà không có bằng chứng lợi ích.
- **Thêm hàng loạt game để đạt 500–700 game:** trang mỏng làm việc lập chỉ mục khó hơn (chẩn đoán 1). Chỉ thêm theo trụ 4.
- **Đối đầu trực tiếp từ khoá lớn như "Blox Fruits codes":** các site lớn giữ top nhiều năm. Chỉ làm khi trụ 3 đạt độ tươi trong 24 giờ.
- **Premium, thông báo đẩy, lưu game yêu thích:** chưa có người dùng quay lại để đo.
- **Dựa vào bảng ước tính doanh thu bên ngoài:** chỉ dùng RPM thật từ AdSense sau khi được duyệt.

## 6. Nhịp xem lại hằng tuần (mỗi thứ Hai)

1. **Search Console** (7 ngày so với 7 ngày trước): lượt nhấp và hiển thị của trang `/games/`; số trang được lập chỉ mục; 20 truy vấn đầu; game chưa có → hàng đợi trụ 4.
2. **Analytics riêng và GA4:** lượt xem người thật, `code_copy` trên lượt xem, tỉ lệ khách ngoài VN, số báo hết hạn.
3. **DB:** số code mới trong tuần, số nguồn đang chạy, thời gian từ lúc game phát code tới lúc lên site (mẫu 10 code).
4. **Ghi kết quả** vào mục 7: việc nào đạt hoặc không đạt, giả thuyết nào bị bác, và việc tiếp theo.

## 7. Nhật ký kết quả

| Tuần | Nhấp `/games/` | Trang được lập chỉ mục | Code mới | Ghi chú |
|---|---|---|---|---|
| 2026-12-27 → 30 | 0 | 2 (trang chủ) | 25 | mốc gốc |
| 2027-01-02 | — | — | 1479 còn hạn + 4693 hết hạn (nhập) | Thêm 66 game quốc tế từ danh sách 100 game của chủ dự án (S/A = trending), đưa lại Genshin và Star Rail, bật hoyo-codes. Sitemap 412 → 557 URL. Đo lượt hiển thị các trang này trên Search Console từ 2027-01-16 |

## 8. Cần chủ dự án quyết

1. ~~Cookie cho khách VN (1.1)~~ — đã quyết 2027-01-01: VN mặc định cho phép.
2. **Title tiếng Anh (3.3):** giữ "working codes", hay đổi thành "active codes"/"codes" cho tới khi code được xác minh?
3. **Ai làm quy trình cập nhật hằng ngày (3.2):** bạn nhập tay qua admin theo danh sách tôi lập mỗi tuần, hay ưu tiên sửa và bật lại nguồn tự động trước (3.1)?
