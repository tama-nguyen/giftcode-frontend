import type { PageType, SlotKey } from '@/shared/api/admin/ads';

export interface Slot { key: SlotKey; page: PageType; name: string; where: string; partnerOnly?: boolean; desktopOnly?: boolean }

/** Slots the public pages render (features/site/ad-slot.tsx and sponsor-card.tsx). A placement only shows when its key matches one. `partnerOnly`: AdSense is not allowed there. */
export const SLOTS: Slot[] = [
  { key: 'game-mid', page: 'game_detail', name: 'Sau danh sách code', where: 'Trang game, sau danh sách code còn hạn' },
  { key: 'game-sidebar', page: 'game_detail', name: 'Cột bên', where: 'Trang game, cột bên trên máy tính', desktopOnly: true },
  { key: 'game-top', page: 'game_detail', name: 'Cuối trang', where: 'Trang game, sau phần mô tả (dưới danh sách code)' },
  { key: 'after-copy', page: 'game_detail', name: 'Thẻ sau lần chép thứ 3', where: 'Trang game, thẻ nhỏ ở góc sau lần chép code thứ 3 trong ngày', partnerOnly: true },
  { key: 'home-mid', page: 'home', name: 'Sau khu code mới', where: 'Trang chủ, sau khu code mới' },
  { key: 'list-mid', page: 'game_list', name: 'Giữa lưới game', where: 'Danh sách game, giữa lưới (khi có hơn 12 game)' },
  { key: 'latest-mid', page: 'latest', name: 'Cuối danh sách', where: 'Code mới nhất, cuối danh sách' },
  { key: 'trending-mid', page: 'trending', name: 'Cuối lưới game', where: 'Đang hot, cuối lưới game' },
];
/** One name for a slot across pages. */
export const slotId = (s: Slot) => `${s.page}/${s.key}`;
export const slotOf = (key: string) => SLOTS.find((s) => s.key === key);

/** The outline of each page, top to bottom: a string is the page's own content, `slot` a place for a banner. `aside` is the right column. */
export type MapRow = string | { slot: SlotKey };
export interface PageMap { page: PageType; main: MapRow[]; aside?: MapRow[] }
export const PAGE_MAPS: PageMap[] = [
  { page: 'game_detail', main: ['Tên game, danh sách code', { slot: 'game-mid' }, 'Code hết hạn, giới thiệu game', { slot: 'game-top' }, { slot: 'after-copy' }], aside: ['Game liên quan', { slot: 'game-sidebar' }] },
  { page: 'home', main: ['Slide nổi bật, code mới', { slot: 'home-mid' }, 'Game phổ biến, thể loại'] },
  { page: 'game_list', main: ['12 game đầu', { slot: 'list-mid' }, 'Các game còn lại'] },
  { page: 'latest', main: ['Danh sách code mới', { slot: 'latest-mid' }] },
  { page: 'trending', main: ['Lưới game đang hot', { slot: 'trending-mid' }] },
];
