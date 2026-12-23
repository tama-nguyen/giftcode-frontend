# 07. Admin: nguồn đồng bộ, lịch sử chạy, tác vụ nền

## 1. Mục tiêu và phạm vi

**Mục tiêu:** owner và editor xem và điều khiển phần tự động trên dữ liệu thật:
- nguồn: danh sách, tạo, sửa, bật/tắt, "Đồng bộ ngay";
- lịch sử chạy của từng nguồn và lỗi trích xuất, chạy lại;
- trang Tác vụ nền: hàng tác vụ, tác vụ lỗi, outbox, worker còn sống.

**Trong phạm vi:** `src/features/admin/sources/*`, `workers/*`, adapter `src/shared/api/admin/{sources,workers}.ts`.

**Ngoài phạm vi:** logic đồng bộ của worker ([BE 02](../../../backend/docs/plans/02-worker-enable-hoyo.md), [BE 03](../../../backend/docs/plans/03-worker-hardening.md)).

## 2. Luồng end-to-end

1. **Danh sách nguồn**
   - `sources/sources-page.tsx` gọi `listSources()`: `GET /admin-api/sources` trả `SourceListResponse {items, page, pageSize, total, supportedTypes}`.
   - Backend `sources/api/router/sources.py` đọc bảng `sources`, `source_games`, `sync_runs` (lần chạy cuối), `games`.
   - Lọc theo sức khoẻ và tên vẫn làm phía máy, vì số nguồn nhỏ.
2. **Tạo nguồn**
   - `source-dialog.tsx` gọi `createSource(body)`: `POST /sources`.
   - Body ví dụ:
     ```json
     {"name":"hoyo-codes (seriaati)","type":"public_api","reliability":"community","enabled":true,"syncIntervalMinutes":60,
      "games":[{"gameId":"1"}],
      "config":{"url":"https://hoyo-codes.seria.moe/codes?game=genshin","itemsPath":"codes","codeField":"code","rewardField":"rewards","statusField":"status","activeValues":["OK"]}}
     ```
   - Backend kiểm loại có adapter, chu kỳ ≥ 60 phút (`interval_too_short`) và cấu hình (`invalid_config`). Địa chỉ phải là https công khai (`unsafe_url`).
   - Chỉ owner được đặt `trusted`/`official` (`owner_only`).
   - Ghi bảng `sources`, `source_games` và đặt `next_run_at`.
3. **Sửa nguồn, bật/tắt**: `updateSource(id, body)` gọi `PATCH /sources/{id}` (`UpdateSourceRequest`: `name, enabled, reliability, syncIntervalMinutes, config, games`).
4. **Đồng bộ ngay**
   - Nút ↻ gọi `syncSourceNow(id)`: `POST /sources/{id}/actions/sync` trả `{queued:true, jobId}`.
   - Nếu chưa đủ 60 phút từ lần trước, backend trả `429 synced_recently` với `fields.retryAt`, và toast báo giờ thử lại.
   - Job `sync-source` chạy trong procrastinate theo chuỗi: khoá nguồn → tải → lập kế hoạch → lưu → ghi kết quả.
   - Kết quả ghi `sync_runs`, `raw_documents`, `extraction_failures`, `giftcodes`, `giftcode_sources`, `outbox_events`.
5. **Lịch sử chạy**
   - `source-runs-dialog.tsx` gọi `listRuns(sourceId, page)`: `GET /sources/{id}/runs?page=1&pageSize=30`, trả Page của `SyncRunResponse`.
   - Bấm một lần chạy lỗi thì `run-failures.tsx` gọi `listRunFailures(runId)`: `GET /sync-runs/{id}/failures` (Page).
   - "Chạy lại" gọi `retryRun(runId)`: `POST /sync-runs/{id}/actions/retry` trả `{queued, jobId}`.
6. **Tác vụ nền** `workers/workers-page.tsx`
   - `getWorkers()` gọi `GET /workers`. Backend `ingestion/api/router/workers.py` đọc bảng hàng đợi procrastinate, `outbox_events`, `sync_runs`, và heartbeat worker.
   - Chạy tay: `runJob(name)` gọi `POST /workers/jobs/{name}/actions/run`.
   - Chạy lại một tác vụ lỗi: `retryJob(name, id)` gọi `POST /workers/jobs/{name}/{id}/actions/retry` (204).
   - Gửi lại outbox: `retryOutbox()` gọi `POST /workers/outbox/actions/retry` trả `{rearmed:n}`.
7. **(Mới) Lần đồng bộ lỗi gần đây**: panel thứ ba trên Tác vụ nền gọi `listFailedRuns(page)`: `GET /sync-runs?status=failed&page=1&pageSize=10` trả `FailedRunResponse` (có `sourceName`). Bấm vào mở lỗi trích xuất như mục 5.

## 3. Bảng ánh xạ

### 3.1 `SourceResponse` → `SourceRow`

| Cũ (`SourceItem`) | Backend | Kiểu |
| --- | --- | --- |
| id, type, name, reliability, enabled, health | giống | |
| catalog_key | catalogKey | string \| null |
| sync_interval_minutes | syncIntervalMinutes | integer |
| next_run_at, last_success_at | nextRunAt, lastSuccessAt | string \| null |
| consecutive_failures, zero_code_runs | consecutiveFailures, zeroCodeRuns | integer |
| paused_reason | pausedReason | string \| null |
| game_ids: string[] | **games: `{id, name, slug}[]`** | bỏ bước tra tên game, dùng `name` có sẵn |
| last_run | lastRun `SyncRunResponse \| null` | xem 3.2 |
| (mới) | config, credentialsRef, catalogManaged | backend **có trả `config`**: hộp sửa điền sẵn cấu hình, bỏ câu "API không gửi lại cấu hình" |

### 3.2 `SyncRunResponse` → `RunRow`

| Cũ (`SyncRun`) | Backend |
| --- | --- |
| id, status (`running\|succeeded\|failed`), trigger | giống; trigger `schedule\|manual\|retry\|webhook` |
| started_at, finished_at | startedAt, finishedAt |
| codes_new (number \| null) | codesNew (integer) |
| error_detail, error_code | errorDetail, errorCode |
| (mới) | itemsFetched, codesFound, codesUpdated, sourceId |

Hôm nay `errorCode` là tên lớp exception Python (ví dụ `HTTPStatusError`), hoặc `preflight`, `flood_guard`. Sau [BE 03](../../../backend/docs/plans/03-worker-hardening.md) nó thành mã đã phân loại (`http_4xx`, `http_5xx`, `timeout`, `parse`, `robots_disallowed`, `preflight`, `flood_guard`). Thêm `RUN_ERROR` ở `labels.ts` với câu tiếng Việt cho từng mã, mã lạ thì hiện nguyên.

### 3.3 Workers

| Cũ | Backend | Ghi chú |
| --- | --- | --- |
| `recentFailed[].retryCount` | `attempts` | đổi tên |
| `outbox.oldestSeconds: number` | `oldestSeconds: integer \| null` | xử lý null ở `worker-stats.tsx` |
| queues `counts` `created/retry/active/completed/failed/cancelled` | giống (map) | |
| `recentFailed[]` | thêm `createdAt` | |

### 3.4 Ví dụ cấu hình cho hộp thoại (`source-options.ts`)

Ví dụ hiện tại cần sửa vì trái chính sách nguồn (ADR 0012):
- **mediawiki** đang trỏ tới `fandom.com`, mà backend từ chối Fandom. Đổi sang `https://<game>.wiki.gg/api.php`.
- **rss** đang trỏ tới feed YouTube, nơi robots.txt không cho bot. Đổi sang feed tin Steam `https://store.steampowered.com/feeds/news/app/<appid>/`.

## 4. File tạo và sửa

| File | Việc |
| --- | --- |
| `src/shared/api/admin/sources.ts` | **mới**:<br>• kiểu `SourceRow`, `RunRow`, `RunFailure`;<br>• `listSources`, `getSource`, `createSource`, `updateSource`, `syncSourceNow`;<br>• `listRuns`, `listRunFailures`, `retryRun`, `listFailedRuns` |
| `src/shared/api/admin/workers.ts` | **mới**: `getWorkers`, `runJob`, `retryJob`, `retryOutbox` |
| `sources/sources-page.tsx` | dùng `SourceRow`; cột Game lấy `games[].name` |
| `sources/source-dialog.tsx`, `source-games-field.tsx` | điền sẵn `config`; body như cũ (đã camelCase) |
| `sources/source-options.ts` | sửa hai ví dụ ở 3.4 |
| `sources/source-runs-dialog.tsx`, `run-failures.tsx` | Page + camelCase; thêm cột "Tải / Tìm / Mới" (`itemsFetched / codesFound / codesNew`) |
| `dashboard/source-labels.ts` | dùng `games[].name` |
| `workers/*.tsx` | `attempts`, `oldestSeconds` null; thêm panel "Đồng bộ lỗi gần đây" |
| `labels.ts` | `RUN_ERROR` |

## 5. Các bước

1. `feat(admin): sources list and source dialog on /api/v1/admin/sources`.
2. `feat(admin): run history, failures and retry for sync runs`.
3. `feat(admin): workers page on the FastAPI overview, with failed syncs`.

## 6. Kiểm thử

**Unit:** `src/shared/api/admin/sources.spec.ts`, dùng fixture `sources.json` và `runs.json`:
- `SourceRow.games[0].name` có giá trị;
- `RunRow.codesNew` là number.

**E2E:**
- "sources list, create a source and open its run history" (có sẵn), sửa để không gọi mạng ngoài:
  - *given* biến `E2E_FIXTURE_URL` trỏ tới server fixture (file 10);
  - *when* tạo nguồn `public_api` với `config.url = ${E2E_FIXTURE_URL}/hoyo-genshin.json` rồi bấm "Đồng bộ ngay";
  - *then* trong 60 giây lịch sử chạy có một dòng "Thành công" và "Tìm" ≥ 1.
- "workers view shows a live worker and can run a maintenance job" (có sẵn): thấy "Tiến trình nền đang chạy", bấm "Chạy cleanup ngay" thì có toast.
- **Ca mới** "sync now twice is refused": bấm ↻ lần hai trong 60 phút thì toast có "thử lại sau".

```bash
E2E_FIXTURE_URL=http://127.0.0.1:4410 E2E_BASE_URL=http://localhost:3020 npx playwright test e2e/admin.spec.ts -g "source|worker"
```

**Kiểm DB:** `select status, items_fetched, codes_found, codes_new, error_code from sync_runs order by id desc limit 3;`

## 7. Hoàn thành khi

- [ ] Ba ca e2e xanh.
- [x] Trang Nguồn đồng bộ hiện đúng tên game mà không gọi `/games`.
- [ ] Tác vụ nền hiện worker "đang chạy" khi `giftcode-worker` chạy, và "dừng" sau khi tắt nó khoảng 2 phút.

## 8. Rủi ro, hoàn tác, câu hỏi

- **Server fixture cần backend cho phép địa chỉ local khi test.** SSRF guard (`backend/src/giftcode/integrations/ssrf.py`) chỉ cho https, cổng 443, IP công khai. [BE 01](../../../backend/docs/plans/01-local-stack-and-env.md) mục 4 thêm `FIXTURE_ORIGIN` (ví dụ `http://127.0.0.1:4410`), chỉ có hiệu lực khi `NODE_ENV=test`; khởi động với giá trị này ở `production` thì báo lỗi cấu hình.
- **Hoàn tác:** commit mới đảo file.
