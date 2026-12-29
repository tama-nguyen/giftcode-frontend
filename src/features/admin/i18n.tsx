'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { AstryxProviders } from '@/shared/providers/astryx-providers';

/**
 * Admin copy in Vietnamese (default) and English. The shell, navigation, dashboard, status labels
 * and table chrome come from here; the choice is kept in localStorage and flips <html lang>.
 */
export type AdminLocale = 'vi' | 'en';

const vi = {
  brand: 'Quản trị',
  nav: {
    label: 'Quản trị',
    groups: { general: 'Chung', content: 'Nội dung', operations: 'Vận hành', revenue: 'Doanh thu' },
    dashboard: 'Tổng quan', codes: 'Code', review: 'Cần duyệt', channels: 'Kênh code', import: 'Nhập nhanh', games: 'Game', gameList: 'Danh sách game', newGame: 'Thêm game',
    links: 'Nơi lấy code', taxonomy: 'Nền tảng, thể loại', sources: 'Nguồn đồng bộ', workers: 'Tác vụ nền', ads: 'Quảng cáo', site: 'Nội dung trang',
  },
  shell: {
    search: 'Tìm code', searchPlaceholder: 'Tìm code theo mã hoặc game…', account: 'Tài khoản', logout: 'Đăng xuất', viewSite: 'Xem trang công khai',
    theme: 'Đổi giao diện sáng/tối', language: 'Language: English', collapse: 'Thu gọn menu', expand: 'Mở rộng menu', openMenu: 'Mở menu',
    loading: 'Đang tải', reload: 'Tải lại', owner: 'Owner', editor: 'Editor', home: 'Quản trị',
  },
  common: {
    search: 'Tìm', clear: 'Xóa lọc', allStatuses: 'Mọi trạng thái', allGames: 'Mọi game', status: 'Trạng thái', actions: 'Thao tác', edit: 'Sửa', delete: 'Xóa', cancel: 'Hủy',
    save: 'Lưu', retry: 'Thử lại', viewAll: 'Xem tất cả', never: 'chưa có', rows: 'dòng', of: 'trên', selected: 'đã chọn', clearSelection: 'Bỏ chọn', page: 'Trang',
    loadError: 'Không tải được dữ liệu', noResults: 'Không có kết quả', noResultsHint: 'Thử từ khóa khác hoặc bỏ bộ lọc.',
  },
  dashboard: {
    title: 'Tổng quan', subtitle: 'Code chờ duyệt, nguồn đồng bộ và lượt dùng trên trang công khai.',
    pending: 'Chờ duyệt', pendingHint: 'code mới cần xem', flagged: 'bị gắn cờ', active: 'Code còn hạn', activeHint: 'đang hiện cho người chơi',
    new24h: 'Code mới 24 giờ', new24hHint: 'tìm thấy trong 24 giờ qua', failing: 'Nguồn có vấn đề', failingHint: 'lỗi, tạm dừng hoặc không ra code',
    reports: 'Báo cáo 24 giờ', reportsHint: 'người chơi báo code hỏng', submissions: 'đề xuất chờ xem',
    automation: { healthy: 'Tự động hóa ổn định', warning: 'Có nguồn cần xem', degraded: 'Có nguồn đã tự tạm dừng' },
    chartTitle: 'Code theo ngày', chartSub: 'Code mới tìm thấy và code hết hạn mỗi ngày (giờ UTC).', codesNew: 'Code mới', codesExpired: 'Hết hạn', copies: 'Lượt chép', searches: 'Lượt tìm',
    range: 'Khoảng thời gian', days: (n: number) => `${n} ngày`, total: 'Tổng',
    review: 'Cần duyệt', reviewSub: 'Code mới nhất đang chờ duyệt.', reviewEmpty: 'Đã duyệt hết', reviewEmptyHint: 'Không còn code nào chờ duyệt.', approve: 'Đăng', reject: 'Từ chối', open: 'Mở hàng chờ',
    health: 'Sức khỏe nguồn', healthSub: 'Lần đồng bộ gần nhất và lần chạy tiếp theo.', healthEmpty: 'Chưa có nguồn nào', lastSync: 'Lần cuối', nextRun: 'Lần tới',
    activity: 'Hoạt động gần đây', activitySub: '10 lần đồng bộ mới nhất.', activityEmpty: 'Chưa có lần đồng bộ nào.', newCodes: (n: number) => `${n} code mới`,
    topGames: 'Game được chép code nhiều nhất', topSearches: 'Tìm kiếm không có kết quả', noData: 'Chưa có dữ liệu trong khoảng này.',
    code: 'Code', game: 'Game', reward: 'Phần thưởng', found: 'Tìm thấy', source: 'Nguồn',
    secTodo: 'Việc cần làm', secTodoSub: 'Code chờ duyệt và nguồn đồng bộ đang có vấn đề.',
    secSync: 'Code và đồng bộ', secSyncSub: 'Code tìm thấy, code hết hạn và các lần đồng bộ gần nhất.',
    secUsage: 'Lượt dùng', secUsageSub: 'Người chơi dùng trang công khai thế nào. Biểu đồ và hai bảng dưới cùng theo khoảng thời gian đang chọn.',
    visitsTitle: 'Lượt truy cập', visitsSub: 'Lượt xem trang công khai và số khách mỗi ngày. Một khách là một địa chỉ trong một ngày; địa chỉ không được lưu.',
    views: 'Lượt xem', visitors: 'Khách', countries: 'Theo quốc gia', countriesSub: 'Khách theo nước, đoán từ địa chỉ IP (DB-IP Lite).', country: 'Quốc gia', share: 'Tỉ lệ', noVisits: 'Chưa có khách trong khoảng này.', botsLeftOut: (n: string) => `Đã bỏ ${n} lượt của bot (máy chủ, trình duyệt quá cũ)`,
    usageTitle: 'Lượt dùng theo ngày', usageSub: 'Lượt chép code, lượt tìm và lượt bấm sang trang nhập code.', redeemClicks: 'Bấm nhập code', copiesLabel: 'lượt chép',
  },
  codeStatus: { pending: 'Chờ duyệt', announced: 'Mới cập nhật', active: 'Còn hạn', unknown: 'Có thể đã hết hạn', expired: 'Hết hạn', invalid: 'Không hợp lệ', rejected: 'Đã từ chối' },
  gameStatus: { published: 'Đang hiện', draft: 'Bản nháp', archived: 'Lưu trữ' },
  health: { ok: 'Ổn định', idle: 'Chưa chạy', failing: 'Đang lỗi', paused: 'Tự tạm dừng', stale: 'Lâu không có code' },
  run: { succeeded: 'Thành công', failed: 'Lỗi', running: 'Đang chạy' } as Record<string, string>,
  time: { justNow: 'vừa xong', minutes: (n: number) => `${n} phút trước`, hours: (n: number) => `${n} giờ trước`, days: (n: number) => `${n} ngày trước`, inMinutes: (n: number) => `sau ${n} phút`, inHours: (n: number) => `sau ${n} giờ`, inDays: (n: number) => `sau ${n} ngày`, overdue: 'đến hạn' },
};
export type AdminMessages = typeof vi;

const en: AdminMessages = {
  brand: 'Admin',
  nav: {
    label: 'Admin',
    groups: { general: 'General', content: 'Content', operations: 'Operations', revenue: 'Revenue' },
    dashboard: 'Overview', codes: 'Codes', review: 'Review queue', channels: 'Code channels', import: 'Quick import', games: 'Games', gameList: 'All games', newGame: 'New game',
    links: 'Code sources', taxonomy: 'Platforms, genres', sources: 'Sync sources', workers: 'Background jobs', ads: 'Ads', site: 'Site content',
  },
  shell: {
    search: 'Search codes', searchPlaceholder: 'Search codes by code or game…', account: 'Account', logout: 'Sign out', viewSite: 'View public site',
    theme: 'Toggle light/dark', language: 'Ngôn ngữ: Tiếng Việt', collapse: 'Collapse menu', expand: 'Expand menu', openMenu: 'Open menu',
    loading: 'Loading', reload: 'Reload', owner: 'Owner', editor: 'Editor', home: 'Admin',
  },
  common: {
    search: 'Search', clear: 'Clear filters', allStatuses: 'All statuses', allGames: 'All games', status: 'Status', actions: 'Actions', edit: 'Edit', delete: 'Delete', cancel: 'Cancel',
    save: 'Save', retry: 'Retry', viewAll: 'View all', never: 'never', rows: 'rows', of: 'of', selected: 'selected', clearSelection: 'Clear selection', page: 'Page',
    loadError: 'Could not load data', noResults: 'No results', noResultsHint: 'Try another keyword or clear the filters.',
  },
  dashboard: {
    title: 'Overview', subtitle: 'Codes waiting for review, sync sources and usage on the public site.',
    pending: 'Pending review', pendingHint: 'new codes to check', flagged: 'flagged', active: 'Active codes', activeHint: 'live for players',
    new24h: 'New in 24h', new24hHint: 'found in the last 24 hours', failing: 'Sources with issues', failingHint: 'failing, paused or not finding codes',
    reports: 'Reports in 24h', reportsHint: 'players reporting broken codes', submissions: 'submissions waiting',
    automation: { healthy: 'Automation healthy', warning: 'Some sources need a look', degraded: 'Some sources paused themselves' },
    chartTitle: 'Codes per day', chartSub: 'New codes found and codes expired each day (UTC).', codesNew: 'New codes', codesExpired: 'Expired', copies: 'Copies', searches: 'Searches',
    range: 'Time range', days: (n: number) => `${n} days`, total: 'Total',
    review: 'Needs review', reviewSub: 'Newest codes waiting for review.', reviewEmpty: 'All reviewed', reviewEmptyHint: 'No codes are waiting.', approve: 'Publish', reject: 'Reject', open: 'Open queue',
    health: 'Source health', healthSub: 'Last sync and next scheduled run.', healthEmpty: 'No sources yet', lastSync: 'Last', nextRun: 'Next',
    activity: 'Recent activity', activitySub: 'The 10 latest sync runs.', activityEmpty: 'No sync runs yet.', newCodes: (n: number) => `${n} new codes`,
    topGames: 'Most copied games', topSearches: 'Searches with no results', noData: 'No data in this range yet.',
    code: 'Code', game: 'Game', reward: 'Reward', found: 'Found', source: 'Source',
    secTodo: 'To do', secTodoSub: 'Codes waiting for review and sync sources with problems.',
    secSync: 'Codes and sync', secSyncSub: 'Codes found, codes expired and the latest sync runs.',
    secUsage: 'Usage', secUsageSub: 'How players use the public site. The chart and both tables follow the selected range.',
    visitsTitle: 'Visits', visitsSub: 'Public page views and visitors per day. A visitor is one address on one day; addresses are not stored.',
    views: 'Views', visitors: 'Visitors', countries: 'By country', countriesSub: 'Visitors by country, from the IP address (DB-IP Lite).', country: 'Country', share: 'Share', noVisits: 'No visitors in this range.', botsLeftOut: (n: string) => `${n} bot views left out (servers, outdated browsers)`,
    usageTitle: 'Usage per day', usageSub: 'Code copies, searches and clicks through to the redeem page.', redeemClicks: 'Redeem clicks', copiesLabel: 'copies',
  },
  codeStatus: { pending: 'Pending', announced: 'Announced', active: 'Active', unknown: 'May be expired', expired: 'Expired', invalid: 'Invalid', rejected: 'Rejected' },
  gameStatus: { published: 'Published', draft: 'Draft', archived: 'Archived' },
  health: { ok: 'Healthy', idle: 'Not run yet', failing: 'Failing', paused: 'Auto-paused', stale: 'No codes lately' },
  run: { succeeded: 'Succeeded', failed: 'Failed', running: 'Running' },
  time: { justNow: 'just now', minutes: (n: number) => `${n} min ago`, hours: (n: number) => `${n} h ago`, days: (n: number) => `${n} d ago`, inMinutes: (n: number) => `in ${n} min`, inHours: (n: number) => `in ${n} h`, inDays: (n: number) => `in ${n} d`, overdue: 'due now' },
};

const MESSAGES: Record<AdminLocale, AdminMessages> = { vi, en };
const KEY = 'admin:locale';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener('admin-locale', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('admin-locale', onChange);
  };
}
function read(): AdminLocale {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

type Ctx = { locale: AdminLocale; m: AdminMessages; setLocale: (l: AdminLocale) => void };
const I18n = createContext<Ctx>({ locale: 'vi', m: vi, setLocale: () => undefined });
export const useAdminI18n = () => useContext(I18n);

/** Admin root providers: admin language, plus the Astryx theme, links, strings and toasts in that language. */
export function AdminProviders({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, read, () => 'vi' as const);
  const setLocale = useCallback((l: AdminLocale) => {
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* this page only */
    }
    document.documentElement.lang = l;
    window.dispatchEvent(new Event('admin-locale'));
  }, []);
  const value = useMemo(() => ({ locale, m: MESSAGES[locale], setLocale }), [locale, setLocale]);
  return (
    <I18n.Provider value={value}>
      <AstryxProviders locale={locale}>{children}</AstryxProviders>
    </I18n.Provider>
  );
}

/** "5 phút trước" / "in 3 h": short relative time in the admin language. */
export function relative(m: AdminMessages, iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return m.common.never;
  const diff = Math.round((now - new Date(iso).getTime()) / 1000);
  const s = Math.abs(diff);
  const future = diff < 0;
  if (s < 60) return future ? m.time.overdue : m.time.justNow;
  if (s < 3600) return (future ? m.time.inMinutes : m.time.minutes)(Math.round(s / 60));
  if (s < 86400) return (future ? m.time.inHours : m.time.hours)(Math.round(s / 3600));
  return (future ? m.time.inDays : m.time.days)(Math.round(s / 86400));
}
