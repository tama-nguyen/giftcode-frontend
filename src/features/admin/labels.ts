import type { BadgeVariant } from '@astryxdesign/core/Badge';
import type { GameStatus, LinkKind, Reliability, SourceHealth } from '@/shared/api/contracts/admin';
import type { CodeStatus } from '@/shared/api/types';

type Label = { text: string; tone: BadgeVariant };

/** One colour per status, everywhere in the panel: green live, amber needs a look, red broken, blue informational, grey done. */
export const CODE_TONE: Record<CodeStatus, BadgeVariant> = { pending: 'warning', announced: 'info', active: 'success', unknown: 'orange', expired: 'neutral', invalid: 'error', rejected: 'neutral' };
export const GAME_TONE: Record<GameStatus, BadgeVariant> = { published: 'success', draft: 'warning', archived: 'neutral' };
export const HEALTH_TONE: Record<SourceHealth, BadgeVariant> = { ok: 'success', idle: 'neutral', failing: 'error', paused: 'error', stale: 'warning' };
/** The same health as a StatusDot, where a list row has room for a dot but not a badge. */
export const HEALTH_DOT: Record<SourceHealth, 'success' | 'warning' | 'error' | 'neutral'> = { ok: 'success', idle: 'neutral', failing: 'error', paused: 'error', stale: 'warning' };
const RUN_TONE: Record<string, BadgeVariant> = { succeeded: 'success', failed: 'error', running: 'info' };
export const runTone = (s: string): BadgeVariant => RUN_TONE[s] ?? 'neutral';

/** Vietnamese labels for screens whose copy is not in the admin dictionary yet. */
export const CODE_STATUS: Record<CodeStatus, Label> = {
  pending: { text: 'Chờ duyệt', tone: CODE_TONE.pending }, announced: { text: 'Mới cập nhật', tone: CODE_TONE.announced }, active: { text: 'Còn hạn', tone: CODE_TONE.active }, unknown: { text: 'Có thể đã hết hạn', tone: CODE_TONE.unknown },
  expired: { text: 'Hết hạn', tone: CODE_TONE.expired }, invalid: { text: 'Không hợp lệ', tone: CODE_TONE.invalid }, rejected: { text: 'Đã từ chối', tone: CODE_TONE.rejected },
};
export const GAME_STATUS: Record<GameStatus, Label> = { published: { text: 'Đang hiện', tone: 'success' }, draft: { text: 'Bản nháp', tone: 'warning' }, archived: { text: 'Lưu trữ', tone: 'neutral' } };
export const HEALTH: Record<SourceHealth, Label> = { ok: { text: 'Ổn định', tone: 'success' }, idle: { text: 'Chưa chạy', tone: 'neutral' }, failing: { text: 'Đang lỗi', tone: 'error' }, paused: { text: 'Tự tạm dừng', tone: 'error' }, stale: { text: 'Lâu không có code', tone: 'warning' } };
export const RELIABILITY: Record<Reliability, string> = { official: 'Chính thức', trusted: 'Tin cậy', community: 'Cộng đồng', unverified: 'Có thể đã hết hạn' };
export const LINK_KIND: Record<LinkKind, string> = { official: 'Chính thức', community: 'Cộng đồng', redeem_page: 'Trang nhập code', social: 'Mạng xã hội' };
const RUN_STATUS: Record<string, string> = { succeeded: 'Thành công', failed: 'Lỗi', running: 'Đang chạy' };
export const runStatus = (s: string): Label => ({ text: RUN_STATUS[s] ?? s, tone: runTone(s) });
export const PAGE_TYPE: Record<string, string> = { home: 'Trang chủ', game_list: 'Danh sách game', game_detail: 'Trang game', latest: 'Code mới nhất', trending: 'Đang hot' };
export const PROVIDER: Record<string, string> = { adsense: 'AdSense', sponsored: 'Nhà tài trợ', affiliate: 'Tiếp thị liên kết', custom: 'Tự chọn' };

const nf = new Intl.NumberFormat('vi');
export const num = (n: number | string) => nf.format(Number(n));
export const dateTime = (iso: string) => new Intl.DateTimeFormat('vi', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));
export const dateOnly = (iso: string) => new Intl.DateTimeFormat('vi', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(iso));
/** dd/mm/yyyy, for table cells where the medium date would be cut. */
export const dateShort = (iso: string) => new Intl.DateTimeFormat('vi', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

/** "5 phút trước"; pair it with the absolute time in a tooltip (see shared/when.tsx). */
export function ago(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return 'chưa có';
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.round(s / 60)} phút trước`;
  if (s < 86400) return `${Math.round(s / 3600)} giờ trước`;
  return `${Math.round(s / 86400)} ngày trước`;
}
