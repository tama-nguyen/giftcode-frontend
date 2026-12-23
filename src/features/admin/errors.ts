import { ApiError } from '@/shared/api/admin/client';

const TEXT: Record<string, string> = {
  invalid_credentials: 'Email, mật khẩu hoặc mã xác thực chưa đúng.', account_locked: 'Tài khoản tạm khóa vì sai nhiều lần. Thử lại sau 15 phút.', totp_required: 'Tài khoản owner cần bật mã xác thực (TOTP). Tạo lại tài khoản bằng lệnh create-admin.',
  not_authenticated: 'Phiên đăng nhập đã hết. Hãy đăng nhập lại.', csrf_token_invalid: 'Phiên làm việc đã cũ. Tải lại trang rồi thử lại.', owner_only: 'Chỉ owner được làm việc này.',
  slug_taken: 'Slug này đã được dùng cho game khác.', translation_required: 'Game cần ít nhất một bản dịch để được giữ và đăng.',
  game_published: 'Game đang được đăng. Hãy ẩn hoặc lưu trữ trước khi xóa.', game_has_codes: 'Game đã có code hoặc code người chơi gửi nên không xóa được. Hãy lưu trữ game.', stale_profile: 'Người khác vừa lưu nội dung trang. Tải lại rồi lưu lại.', stale_page: 'Người khác vừa lưu trang này. Tải lại rồi lưu lại.', slot_taken: 'Ô này vừa có banner khác. Danh sách đã được tải lại, hãy thử lại.', duplicate_code: 'Code này đã có cho game và khu vực đó.', game_not_found: 'Không tìm thấy game.',
  game_category_forbidden: 'Không đăng game bài đổi thưởng, cá cược, server lậu hay mod/hack.',
  no_adapter: 'Loại nguồn này chưa có bộ đồng bộ tự động.', invalid_config: 'Cấu hình nguồn chưa đúng', unsafe_url: 'Địa chỉ này không được phép tải', interval_too_short: 'Nguồn tự động chỉ được đồng bộ tối đa 60 phút một lần.',
  media_disabled: 'Máy chủ chưa cấu hình nơi lưu ảnh (R2 hoặc MEDIA_LOCAL_DIR).', file_too_large: 'Ảnh lớn hơn 5 MB.', alt_text_required: 'Cần mô tả ảnh bằng cả hai ngôn ngữ.', unsupported_image_type: 'Chỉ nhận PNG, JPEG, WebP hoặc GIF.', file_required: 'Chưa chọn ảnh.',
  challenge_required: 'Cần xác nhận thêm trước khi làm việc này.', invalid_input: 'Dữ liệu chưa hợp lệ.', not_found: 'Không tìm thấy mục này. Có thể nó đã bị xóa.', conflict: 'Dữ liệu vừa bị thay đổi ở nơi khác. Tải lại trang rồi thử lại.', already_resolved: 'Mục này đã được xử lý rồi.', cannot_modify_self: 'Không tự đổi quyền hoặc khóa chính tài khoản của mình.', duplicate_email: 'Email này đã có tài khoản.', admin_user_not_found: 'Không tìm thấy tài khoản.', item_not_in_game: 'Vật phẩm không thuộc game này.', invalid_code: 'Code không hợp lệ.', unavailable: 'Dịch vụ tạm thời không sẵn sàng.',
  job_not_runnable: 'Tác vụ này không chạy tay được.', bad_job: 'Không tìm thấy tác vụ.', rate_limited: 'Bạn thao tác quá nhanh. Đợi một chút rồi thử lại.',
};
const WITH_DETAIL = new Set(['invalid_config', 'unsafe_url']);
const FIELD: Record<string, string> = {
  slug: 'slug', code: 'code', gameId: 'game', officialRedeemUrl: 'link nhập code', officialUrl: 'trang chính thức', url: 'đường dẫn', sourceUrl: 'link nguồn', expiresAt: 'ngày hết hạn', reason: 'lý do', name: 'tên', label: 'nhãn', slotKey: 'mã vị trí', syncIntervalMinutes: 'chu kỳ đồng bộ', codePattern: 'mẫu code', rewards: 'phần thưởng',
  tagline: 'câu giới thiệu', description: 'mô tả', guide: 'hướng dẫn', seoTitle: 'tiêu đề SEO', seoDescription: 'mô tả SEO', config: 'cấu hình', redeemInstructions: 'cách nhập code', platformSlugs: 'nền tảng', categorySlugs: 'thể loại', releaseDate: 'ngày ra mắt', iconUrl: 'link icon',
};

/** Turns anything thrown by the client into one Vietnamese sentence. Raw JSON never reaches the screen. */
export function errorText(e: unknown): string {
  if (!(e instanceof ApiError)) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
  const body = (e.body && typeof e.body === 'object' ? e.body : {}) as { error?: { code?: string; message?: string; fields?: Record<string, string> | null } | string; detail?: unknown };
  const err = typeof body.error === 'object' && body.error ? body.error : {};
  const code = err.code ?? '';
  const fields = err.fields ?? {};
  if (code === 'synced_recently') return fields['retryAt'] ? `Nguồn vừa đồng bộ, thử lại sau ${new Intl.DateTimeFormat('vi', { timeStyle: 'short' }).format(new Date(fields['retryAt']))}.` : 'Nguồn vừa đồng bộ, thử lại sau ít phút.';
  if (code === 'owner_only' && /trusted|official/.test(err.message ?? '')) return 'Chỉ owner được đánh dấu nguồn tin cậy, hoặc đổi cấu hình và game của nguồn tin cậy.';
  if (code === 'in_use') return `Không xóa được: đang có ${fields['games'] ?? 'một số'} game sử dụng mục này.`;
  if (code === 'transition_not_allowed' || code === 'already_in_status') return transitionText(code);
  if (code === 'validation_failed') {
    const names = [...new Set(Object.keys(fields).map((k) => k.split('.').findLast((p) => FIELD[p])).filter((p): p is string => !!p).map((p) => FIELD[p]))];
    return names.length ? `Chưa hợp lệ: ${names.join(', ')}.` : 'Có ô chưa hợp lệ. Kiểm tra lại các ô đã nhập.';
  }
  const known = code && TEXT[code];
  if (known) return WITH_DETAIL.has(code) && err.message ? `${known}: ${err.message}` : known;
  if (e.status === 404) return 'Không tìm thấy mục này. Có thể nó đã bị xóa.';
  if (e.status === 403) return 'Bạn không có quyền làm việc này.';
  if (e.status === 429) return TEXT['rate_limited']!;
  if (e.status >= 500) return 'Máy chủ gặp lỗi. Thử lại sau ít phút.';
  return 'Yêu cầu không hợp lệ. Kiểm tra lại thông tin đã nhập.';
}

/** Per-item errors of a bulk change arrive as plain messages from the status rules. */
/** Why one code of a bulk change failed, from its error code. */
export function transitionText(code: string | null = null): string {
  if (code === 'already_in_status') return 'Code đã ở trạng thái này rồi.';
  if (code === 'transition_not_allowed') return 'Bước chuyển trạng thái này chỉ owner được làm.';
  if (code === 'not_found') return 'Code không còn tồn tại.';
  return 'Không chuyển được trạng thái này.';
}
