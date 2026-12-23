# 03. Ghi dữ liệu từ trang công khai: báo code, gửi code, sự kiện

## 1. Mục tiêu và phạm vi

**Mục tiêu:** ba thao tác ghi của người chơi chạy với FastAPI:
- báo code chạy hay hỏng (feedback);
- gửi code mới (submission);
- sự kiện copy, mở trang nhập code, chia sẻ (events).

**Trong phạm vi:** đích rewrite (đã làm ở file 01), `src/shared/api/public/actions.ts`, cách đọc lỗi `429` và `challenge_required` ở `submit-form.tsx` và `feedback-icons.tsx`.

**Ngoài phạm vi:** widget Turnstile. Backend chỉ đòi khi `TURNSTILE_SECRET` có giá trị; hiện để trống. Ghi thành việc sau.

## 2. Luồng end-to-end

1. **Báo code hỏng**
   - Người chơi bấm biểu tượng ở `src/features/game/feedback-icons.tsx`.
   - Gọi `sendFeedback({giftcodeId:'812', kind:'expired', locale:'vi', clientId})`.
   - Trình duyệt gửi `POST /v1/feedback` (cùng origin). Next rewrite tới `POST ${API_URL}/api/v1/public/feedback`.
   - Backend `feedback/api/router/feedback.py` ghi bảng `feedback_reports` (chống trùng theo `clientId` và `rate_limit_counters`), rồi trả `200 {"status":"recorded"|"already_recorded"}`.
   - Job `decay-confidence` mỗi giờ tính lại `confidence_score`. Code nhiều báo hỏng có thể bị gắn cờ và vào hàng "Cần xem lại" của admin.
2. **Gửi code mới**
   - Form `src/features/site/submit-form.tsx` gọi `sendSubmission({gameSlug, code, rewardText, sourceUrl, website: '', clientId})`.
   - Trình duyệt gửi `POST /v1/submissions`, Next rewrite tới `/api/v1/public/submissions`, backend `submissions/api/router/submissions.py` ghi bảng `submissions`.
   - Trả `201 {"status":"received"}`. Code sai dạng trả `400 invalid_code`; gửi dồn dập trả `429 rate_limited`.
   - Admin thấy số ở `review.submissions` trên tổng quan.
3. **Sự kiện**
   - Bấm copy gọi `track({type:'code_copy', giftcodeId, gameSlug, locale})` ở `src/lib/client.ts`, rồi `navigator.sendBeacon('/v1/events', ...)`.
   - Next rewrite tới `/api/v1/public/events`, ghi bảng `analytics_events`, trả `204`.
   - Biểu đồ "Lượt dùng" trên tổng quan admin (`/dashboard/series`) cộng số này.

## 3. Bảng ánh xạ

| Frontend gửi | Backend nhận | Ghi chú |
| --- | --- | --- |
| feedback `giftcodeId, kind, locale, clientId` | `FeedbackRequest`: `giftcodeId` (bắt buộc), `kind` (`worked, expired, invalid, already_redeemed, region_locked, wrong_reward`), `locale?` (`vi\|en`), `clientId?`, `note?`, `regionHint?`, `turnstileToken?`, `website?` | khớp |
| submission `gameSlug, code, rewardText?, sourceUrl?, website, clientId` | `SubmissionRequest`: cùng tên, `website?: string\|null` | `website` đang là `FormDataEntryValue \| null`, đổi thành `String(f.get('website') ?? '')` |
| event `type, giftcodeId?, gameSlug?, locale?` | `EventRequest`: `type` (`code_copy, code_copy_all, redeem_click, feedback_submit, share`) | khớp với `TrackEvent` ở `src/lib/client.ts` (đã kiểm) |
| phản hồi feedback | `200 {"status":"recorded"}` hoặc `{"status":"already_recorded"}` | hiện coi mọi `ok` là thành công, giữ nguyên |
| phản hồi submission | `201 {"status":"received"}` | `res.ok` vẫn đúng |
| lỗi | `{error:{code}}`: `rate_limited` (429), `challenge_required` (400), `invalid_code` (400), `validation_failed` (400) | `submit-form` đọc `code` để báo đúng câu |

## 4. File sửa

| File | Việc |
| --- | --- |
| `src/shared/api/public/actions.ts` | `sendSubmission` trả `{ ok: boolean; code?: string; status: number }` sau khi đọc `error.code` từ body. `website` thành chuỗi. `sendFeedback` giữ "không bao giờ ném" |
| `src/features/site/submit-form.tsx` | state `'invalid'` khi `code === 'invalid_code'`, `'limited'` khi 429, `'challenge'` khi `challenge_required` (câu: "Cần xác minh bạn không phải máy, tải lại trang rồi thử lại") |
| `src/lib/i18n.ts` | thêm chuỗi vi/en cho `submitInvalid`, `submitChallenge` |

## 5. Các bước

1. `feat(public): send feedback, submissions and events to /api/v1/public`. Đường dẫn: `src/shared/api/public/actions.ts src/features/site/submit-form.tsx src/lib/i18n.ts`. Phần rewrite đã nằm trong commit của file 01.

## 6. Kiểm thử

**Unit:** `src/shared/api/public/actions.spec.ts`:
- `sendSubmission` với fetch trả `400 {"error":{"code":"invalid_code"}}` → `{ok:false, code:'invalid_code'}`;
- `sendFeedback` khi fetch ném lỗi → trả `null`, không ném.

**E2E:** `e2e/public.spec.ts`:
- Ca "submit a code" có sẵn: *given* trang `/vi/submit`; *when* gửi code `E2E${Date.now()}` cho Genshin; *then* thấy thông báo đã nhận. Sau đó kiểm DB: `select count(*) from submissions where code like 'E2E%'` ≥ 1.
- Ca "copy, feedback" có sẵn: sau khi bấm "hỏng", kiểm `select kind from feedback_reports order by id desc limit 1` = `expired`.
- **Ca mới** "event copy được ghi": chặn request `**/v1/events` bằng `page.waitForRequest` rồi `expect(request.postDataJSON().type).toBe('code_copy')`; phản hồi 204.

```bash
E2E_BASE_URL=http://localhost:3020 npx playwright test e2e/public.spec.ts -g "submit|feedback|event"
```

## 7. Hoàn thành khi

- [ ] Ba ca e2e trên xanh trên desktop và Pixel 7.
- [ ] Log uvicorn có `POST /api/v1/public/feedback 200`, `POST /api/v1/public/submissions 201`, `POST /api/v1/public/events 204`.
- [ ] Gửi 30 lần liên tục từ một trình duyệt thì nhận 429 và form báo "gửi quá nhanh".

## 8. Rủi ro, hoàn tác, câu hỏi

- **IP người dùng cho giới hạn tần suất (quan trọng).** Đường đi thật là trình duyệt → Caddy → Next (rewrite) → API. Backend `core/security.py: client_address` lấy **phần tử cuối** của `X-Forwarded-For` khi `TRUST_PROXY=true`. Phần tử cuối đó là IP của Caddy do Next thêm vào, nên mọi người chơi bị tính chung một IP và chặn nhau. Sửa ở backend: [BE 08 mục 2.3](../../../backend/docs/plans/08-small-api-additions.md) thêm `TRUSTED_PROXY_HOPS` (mặc định 1, production 2). Phải xong trước khi ra mắt.
- **Hoàn tác:** commit mới đảo `actions.ts`.
- **Câu hỏi:** có bật Turnstile lúc ra mắt không? Nếu có, cần thêm widget (việc riêng).
