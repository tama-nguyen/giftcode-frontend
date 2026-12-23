# 13. Chặn cào dữ liệu và siết trang admin

Ngày lập: 2026-12-23. Backend: [`backend/docs/plans/10-security-hardening.md`](../../../backend/docs/plans/10-security-hardening.md).

**Trạng thái (2026-12-23): xong, chưa triển khai production.**

## Đã có từ trước
- CSP, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, HSTS (`next.config.ts`).
- `robots.ts` chặn `/admin`, `/api`, `/v1` và vài bot AI. Web chỉ mở ra ngoài vài endpoint ghi và `/admin-api/*`.

## Đã thêm
- **Bộ chặn bot** (`src/lib/bot-guard.ts`, gọi từ `src/proxy.ts`), áp dụng cho trang công khai, ảnh chia sẻ `/og/*`, RSS, `sitemap.xml`, `/v1/*` và `/admin-api/*`:
  - 403 cho User-Agent rỗng, thư viện HTTP (curl, python-requests, axios…), trình duyệt tự động, bot SEO, bot AI (GPTBot, ClaudeBot, CCBot, Bytespider…) và agent AI đọc trang hộ người dùng (ChatGPT-User, Claude-User, Perplexity-User…). Googlebot, Bingbot, DuckDuckBot, Applebot và bot xem trước link (Facebook, Twitter, Discord, Zalo) không bị chặn.
  - 429 kèm `Retry-After`, đếm theo IP mỗi phút (IPv6 đếm theo dải /64):

    | Loại | Giới hạn |
    |---|---|
    | Trang | 120 |
    | Router tự fetch, gồm prefetch (`Sec-Fetch-Dest: empty`) | 600 |
    | Tìm kiếm: `/*/search` và mọi trang có `?q=` | 20 (router fetch: 60) |
    | Ảnh chia sẻ, RSS, sitemap | 30 |
    | `/v1/*` (gửi code, báo code, sự kiện) | 60, API còn giới hạn riêng |
    | `/admin-api/*` | 300, đăng nhập còn giới hạn riêng |
- **Ô tìm kiếm:** ô nào gọi server khi đang gõ thì chờ 300–350 ms sau phím cuối (trang game, danh sách game, admin). Ô trên header chỉ gửi khi nhấn Enter.
- **Từ khóa tự do không vào cache:** nếu không, gửi từ khóa ngẫu nhiên liên tục sẽ làm đầy bộ nhớ.
- `BOT_GUARD=on|off` (mặc định bật ở production, tắt khi dev). `TRUST_PROXY=true` thì mới giới hạn theo IP (lấy mục cuối của `X-Forwarded-For`); không có proxy tin cậy thì chỉ chặn theo User-Agent. `docker-compose.prod.yml` đã đặt cả hai.
- `robots.ts` thêm đủ tên bot SEO và AI.
- `/admin`: `X-Robots-Tag: noindex, nofollow` và `Cache-Control: no-store` (đã kiểm trên bản build production).

## Giới hạn
- User-Agent giả được dễ dàng, `Sec-Fetch-Dest` cũng vậy. Bộ đếm nằm trong bộ nhớ, **riêng từng instance** và mất khi khởi động lại.
- Bot giả User-Agent của trình duyệt và đổi IP vẫn đọc được trang: code là nội dung công khai, chỉ làm việc cào chậm và tốn kém hơn.
- File tĩnh `/_next/static`, `/media` không đếm ở đây; để CDN lo.
- Chạy Playwright (HeadlessChrome) vào bản production thì đặt `BOT_GUARD=off` ở môi trường đó.

## Việc ở production: chặn thật nằm ở CDN/WAF (Cloudflare)
1. Proxy qua Cloudflare, bật Managed Rules và Bot Fight Mode; bật "Block AI bots". Đang bị tấn công thì bật Under Attack Mode.
2. Custom rule: cho qua `cf.client.bot` (bot đã xác minh); Managed Challenge với ASN trung tâm dữ liệu trên trang công khai.
3. Rate limiting rule theo IP: trang công khai 120/phút, `*/search*` 20/phút, `/admin-api/auth/login` 10/phút, `/v1/*` 20/phút.
4. VPS chỉ nhận 80/443 từ dải IP Cloudflare; `trusted_proxies` với dải IP Cloudflare đã có sẵn trong Caddyfile.
5. `/admin`, `/admin-api`: nên giới hạn theo IP hoặc đặt sau Cloudflare Access.
