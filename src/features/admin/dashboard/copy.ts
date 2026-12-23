import type { AdminLocale } from '../i18n';

/** Copy the overview needs beyond the shared admin dictionary. */
const COPY = {
  vi: { alerts: (n: number) => `${n} cảnh báo mở`, activitySub: 'Lần đồng bộ mới nhất của từng nguồn và thao tác của quản trị viên.', tabs: 'Loại hoạt động', syncs: 'Đồng bộ', actions: 'Thao tác', noActions: 'Chưa có thao tác nào.', system: 'Hệ thống', game: 'Game', query: 'Từ khoá', times: 'Số lần', copyShare: (n: number) => `${n}% lượt chép`, zeroHint: 'Nên thêm game hoặc tên gọi khác cho những từ khoá này.', topGamesSub: 'Lượt chép code và lượt bấm sang trang nhập code của từng game.', rangeNote: (n: number) => `Số liệu ${n} ngày gần nhất.` },
  en: { alerts: (n: number) => `${n} open alerts`, activitySub: 'The latest run of each source, and what admins did.', tabs: 'Kind of activity', syncs: 'Syncs', actions: 'Actions', noActions: 'No actions yet.', system: 'System', game: 'Game', query: 'Query', times: 'Times', copyShare: (n: number) => `${n}% of copies`, zeroHint: 'Consider adding these games or alternative names.', topGamesSub: 'Code copies and clicks through to the redeem page, per game.', rangeNote: (n: number) => `Last ${n} days.` },
};
export const dashboardCopy = (locale: AdminLocale) => COPY[locale];
