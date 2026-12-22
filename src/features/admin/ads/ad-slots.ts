/** Slots the public pages render (components/public/ad-slot.tsx callers). A placement only shows when its key matches one. */
export const SLOTS: { key: string; page: 'home' | 'game_list' | 'game_detail' | 'latest' | 'trending'; where: string }[] = [
  { key: 'game-top', page: 'game_detail', where: 'Trang game, sau phần mô tả (dưới danh sách code)' },
  { key: 'game-mid', page: 'game_detail', where: 'Trang game, sau danh sách code còn hạn' },
  { key: 'game-sidebar', page: 'game_detail', where: 'Trang game, cột bên trên máy tính' },
  { key: 'home-mid', page: 'home', where: 'Trang chủ, sau khu code mới' },
  { key: 'list-mid', page: 'game_list', where: 'Danh sách game, giữa lưới (khi có hơn 24 game)' },
  { key: 'latest-mid', page: 'latest', where: 'Code mới nhất, cuối danh sách' },
  { key: 'trending-mid', page: 'trending', where: 'Đang hot, cuối lưới game' },
];
export const slotWhere = (key: string) => SLOTS.find((s) => s.key === key)?.where;
