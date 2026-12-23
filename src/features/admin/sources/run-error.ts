/** Vietnamese sentence per sync error code; an unknown code (a Python exception name today) is shown as is. */
const RUN_ERROR: Record<string, string> = {
  http_4xx: 'Trang nguồn từ chối yêu cầu', http_5xx: 'Máy chủ của nguồn gặp lỗi', timeout: 'Nguồn phản hồi quá lâu', parse: 'Không đọc được nội dung trả về',
  robots_disallowed: 'robots.txt của trang không cho bot đọc', preflight: 'Cấu hình nguồn chưa chạy được', flood_guard: 'Quá nhiều code cùng lúc nên đã chặn lại',
};
export const runErrorText = (code: string) => RUN_ERROR[code] ?? code;
