# 13. Chặn cào dữ liệu và siết trang admin

Ngày lập: 2026-12-23. Backend: [`backend/docs/plans/10-security-hardening.md`](../../../backend/docs/plans/10-security-hardening.md).

**Trạng thái (2026-12-23): xong, chưa triển khai production.**

## Đã có từ trước
- CSP, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, HSTS (`next.config.ts`).
- `robots.ts` chặn `/admin`, `/api`, `/v1` và vài bot AI. Web chỉ mở ra ngoài vài endpoint ghi và `/admin-api/*`.

## Đã thêm
- **Bộ chặn bot** (`src/lib/bot-guard.ts`, gọi từ `src/proxy.ts`), chỉ áp dụng cho trang công khai:
  - 403 cho User-Agent rỗng, thư viện HTTP (curl, python-requests, axios…), trình duyệt headless, bot SEO và AI. Googlebot, Bingbot, DuckDuckBot, Applebot và bot xem trước link (Facebook, Twitter, Discord, Zalo) không bị chặn.
  - 429 kèm `Retry-After`: mỗi IP 120 lượt trang/phút, `/*/search` 20/phút. Request do router tự fetch (`Sec-Fetch-Dest: empty`, gồm prefetch khi rê chuột) đếm riêng: 600 và 60, để người đọc thật không bị chặn.
- `BOT_GUARD=on|off` (mặc định bật ở production, tắt khi dev). `TRUST_PROXY=true` thì mới giới hạn theo IP (lấy mục cuối của `X-Forwarded-For`); không có proxy tin cậy thì chỉ chặn theo User-Agent. `docker-compose.prod.yml` đã đặt cả hai.
- `robots.ts` thêm đủ tên bot SEO và AI.
- `/admin`: `X-Robots-Tag: noindex, nofollow` và `Cache-Control: no-store` (đã kiểm trên bản build production).

## Giới hạn
- User-Agent giả được dễ dàng, `Sec-Fetch-Dest` cũng vậy. Bộ đếm nằm trong bộ nhớ, **riêng từng instance** và mất khi khởi động lại.
- Không chặn: `sitemap.xml`, RSS `/<locale>/latest/feed.xml` (để trình đọc RSS dùng), ảnh OG.
- Chạy Playwright (HeadlessChrome) vào bản production thì đặt `BOT_GUARD=off` ở môi trường đó.

## Việc ở production: chặn thật nằm ở CDN/WAF (Cloudflare)
1. Proxy qua Cloudflare, bật Managed Rules và Bot Fight Mode; bật "Block AI bots".
2. Custom rule: cho qua `cf.client.bot` (bot đã xác minh); Managed Challenge với ASN trung tâm dữ liệu trên trang công khai.
3. Rate limiting rule theo IP: trang công khai 120/phút, `*/search*` 20/phút, `/admin-api/auth/login` 10/phút, `/v1/*` 20/phút.
4. VPS chỉ nhận 80/443 từ dải IP Cloudflare; thêm `trusted_proxies` trong Caddyfile để giới hạn theo IP thấy đúng khách.
5. `/admin`, `/admin-api`: nên giới hạn theo IP hoặc đặt sau Cloudflare Access.
