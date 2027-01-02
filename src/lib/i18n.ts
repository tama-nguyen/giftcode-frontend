import { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from '@/shared/api/contracts/locale';

export { DEFAULT_LOCALE, LOCALES, isLocale };
export type { Locale };

const en = {
  spotlightRegion: 'Featured', spotlightCta: 'View codes', spotlightSlideOf: '{n} of {m}', socialOther: 'Website',
  justNow: 'just now', minutesAgo: '{n} min ago', hoursAgo: '{n} h ago', daysAgo: '{n} {n|day|days} ago', workedScore: '{pct}% worked · {n} {n|vote|votes}', platform: 'Platform', server: 'Server', feedTitle: 'Latest gift codes · {site}', gameTitle: '{name} Codes ({date})', gameTitleCount: '{name} Codes ({date}) – {n} {n|code|codes}', gameDescRewards: '{n} {name} {n|code|codes}, updated {date}: {rewards}. Copy in one tap.', homeSeoTitle: 'Game codes & free redeem codes, updated daily | {site}', homeSeoDesc: 'New codes every day for {games} {games|game|games} like {names}. Copy in one tap, with rewards and expiry dates shown.', gameDesc: '{n} {name} {n|code|codes}, updated {date}. See the rewards and copy in one tap.', gameDescEmpty: 'Gift codes for {name}. New codes show up here as soon as they are confirmed.', latestSeoTitle: 'Latest gift codes for every game ({date})', latestSeoDesc: 'Newest gift codes across all games, newest first, each with its reward and expiry date.',
  // navigation and shared words
  home: 'Home', games: 'Games', latest: 'Latest codes', trending: 'Trending', submit: 'Submit a code', search: 'Search games', skip: 'Skip to content', mainNav: 'Main', menu: 'Menu', close: 'Close', theme: 'Switch light and dark', lang: 'Language', breadcrumb: 'Breadcrumb',
  code: 'Code', codes: 'codes', game: 'Game', allGames: 'All games', viewAll: 'View all', empty: 'Nothing here yet.', next: 'Next', pagination: 'Pages',
  // home
  heroTitle: 'Fresh gift codes for the games you play', heroSub: 'Copy a code, redeem it in the game, collect the reward. Every code shows its status and when it was last checked.',
  heroSearch: 'Find a game or code',
  latestEyebrow: 'Just added', latestSub: 'The newest codes across every game.',
  animeEyebrow: 'Anime and gacha', animeTitle: 'Anime games', animeSub: 'Codes for the anime games on your phone and PC.', animeAll: 'All anime games',
  trendingNow: 'Trending now', trendingEyebrow: 'Popular', trendingSub: 'Games in the spotlight right now.', newGames: 'New games', newGamesSub: 'Recently added to the site.', popularGames: 'Popular games',
  browseTitle: 'Browse by type', browseSub: 'Pick a type to see its games.', gamesCount: 'games',



  // codes
  copy: 'Copy', copied: 'Copied', copyFailed: 'Could not copy. Select the code and copy it by hand.', redeem: 'Redeem on the official site',
  activeCodes: 'Active codes',
  reward: 'Rewards', expires: 'Expires', published: 'Published', region: 'Region', source: 'Source', needs: 'Requires',
  worked: 'It worked', feedbackLabel: 'Did this code work?', thanks: 'Thanks for the report!',
  reportExpired: 'Report expired', reportHint: 'Code not working? Tap the flag next to it to report it as expired.', groupWithReward: 'Reward known', groupCodeOnly: 'Reward not known yet',
  status_UNKNOWN: 'May be expired',
  today: 'today', tomorrow: 'tomorrow', inDays: 'in {n} {n|day|days}',
  // computed text of a game page
  summaryLive: '{n} {name} {n|code|codes}', summaryNew: '{n} new {n|code|codes} on {date}', summaryRewards: 'Main rewards: {rewards}',
  historyTitle: 'Update history', historyUpdated: 'Page last updated on {date}.', historyAdded: 'added {n} {n|code|codes}: {codes}', historyMore: '{codes} and {n} more', historyExpired: '{n} {n|code|codes} expired', cadence: 'New codes arrive about every {n} {n|day|days} on average.',
  redeemTitle: 'How to redeem {name} codes', redeemStepCount: '{n} {n|step|steps}', channelsTitle: 'Official code channels', opensNewTab: '(opens in new tab)', regionVn: 'Vietnam',
  channelWebsite: 'Official website', channelDiscord: 'Discord', channelRobloxGroup: 'Roblox group', channelFacebook: 'Facebook', channelYoutube: 'YouTube', channelX: 'X (Twitter)', channelTiktok: 'TikTok', channelRobloxDescription: 'Game description on Roblox', channelOther: 'Other official page',
  rewardGroup: '{reward} codes ({n})', rewardGroupShow: 'Show these codes', altNames: 'Also known as: {names}',
  // game page
  sponsorOpen: 'Take a look', browse: 'Browse', updated: 'Updated', navThemes: 'Themes', navEcosystems: 'Platforms', statLive: 'codes live', aboutGame: 'About', platforms: 'Platforms', genres: 'Genres', getGame: 'Get the game', related: 'Related games', morePublisher: 'More from {publisher}', hubCount: '{name} · {n} {n|game|games}', allGamesIndex: 'All games A–Z', expiredBlock: 'Expired codes ({n})', caseSensitive: 'Enter codes exactly as shown.',
  // games list
  gamesTitle: 'All games with gift codes', gamesSub: 'Pick your game to see its codes.', filterCategory: 'Type', all: 'All', noGames: 'No games match. Try another name or clear the filters.', clearFilters: 'Clear filters', gamesShown: '{n} {n|game|games}', noCodesYet: 'No codes yet',
  hubTitle: '{name} games with gift codes', hubSub: 'Codes for {name} games.', hubAnimeTitle: 'Anime game codes', hubAnimeSub: 'Gift codes for anime and gacha games on mobile and PC.', hubVnTitle: 'Gift codes for Vietnamese games', hubVnSub: 'Find a game, see the rewards and copy codes for games published in Vietnam.', hubMobileTitle: 'Mobile game codes', hubMobileSub: 'Gift codes for games on phones and tablets.',
  trendingTitle: 'Trending games', expiringSoon: 'Expiring soon', expiringSoonSub: 'Redeem these before they go.', latestList: 'All codes', byGame: 'By game', latestResults: '{n} {n|code|codes}', latestTitle: 'Latest gift codes', latestSummary: '{codes} {codes|code|codes} from {games} {games|game|games}', latestFilter: 'Filter by game', latestNoMatch: 'No new codes match these filters.', moreCodes: '{n} more {n|code|codes}', groupNewCodes: '{n} {n|code|codes}', sourceLabel: 'Source',
  // search
  searchTitle: 'Search codes', searchPlaceholder: 'Game, code or reward (e.g. Primogems)', searchBtn: 'Search', sortBy: 'Sort by', sortNewest: 'Newest', sortExpiring: 'Expiring soon', results: 'results', noResults: 'No codes match your search.',
  // submit
  rewardText: 'Rewards (optional)', rewardHint: 'What the code gives, e.g. 60 Primogems, 10,000 Mora.', gameHasCodes: '{n} {n|code|codes} listed now. Check they do not include yours.', gameNoCodes: 'No codes listed for this game yet.', viewListed: 'View codes', reviewTitle: 'What happens next', reviewStep1: 'We check the source link and try the code.', reviewStep2: 'If it works, it goes on the game page with its reward and expiry.', reviewStep3: 'If it does not, it is dropped. Nothing is shown with your name.', goodCodeTitle: 'A good submission', goodCode1: 'The code exactly as written, capitals included.', goodCode2: 'A link to where it was posted: official page, Discord, livestream.', goodCode3: 'Not already on the game page.', needCodesTitle: 'Games waiting for codes', needCodesSub: 'Nothing listed yet. Pick one to start.', submitTitle: 'Submit a code', submitHint: 'Found a code that is not listed? Send it with a source link. Submissions are reviewed before publishing.', sourceUrl: 'Source link (optional)', sourceHint: 'Where you saw the code, for example the official post.', send: 'Send', sending: 'Sending…', sent: 'Received. A reviewer will check it.', sendAnother: 'Send another', failed: 'Something went wrong. Try again later.', tooMany: 'You have sent too many codes. Please try again later.', noAccount: 'We never ask for your game account or password.',
  // errors
  notFound: 'Page not found', notFoundSub: 'This page does not exist or was moved.', errorTitle: 'This page could not load', errorSub: 'Please try again in a moment.', retry: 'Try again',
  // ads, consent, footer
  ads: 'Advertisement', sponsored: 'Sponsored', affiliate: 'Affiliate link',
  consentTitle: 'Cookies for ads and statistics', consentBody: 'We use Google cookies to show ads, which pay for this site, and to count visits. In Europe they stay off until you allow them; elsewhere you can turn them off here. The site works the same either way.', consentAccept: 'Allow', consentReject: 'Reject', consentMore: 'Privacy policy', cookieSettings: 'Cookie settings',
  appearance: 'Appearance', dashboard: 'Dashboard', language: 'Language', about: 'About', contact: 'Contact', privacy: 'Privacy policy', terms: 'Terms of use', disclaimer: 'Disclaimer', explore: 'Explore', information: 'Information', footer: 'Unofficial fan site. Game names and logos belong to their owners. We never ask for your game account.', updatedOn: 'Last updated',
  // game page flow
  liveCodesStat: '{n} live {n|code|codes}', pageN: 'page {n}', expiresIn: 'Expires in {when}', expiresLeftHours: '{n} h', expiresLeftDays: '{n} {n|day|days}', officialRedeem: 'Official redeem page', listHeading: 'Codes',
  tabLive: 'Live', tabExpired: 'Expired', tabAll: 'All', codesToolbar: 'Filter codes', codeStatusTabs: 'Code status', searchCodes: 'Search code or reward', searchCodesShort: 'Search codes…', rewardFilter: 'Reward type', anyReward: 'All',
  noLiveTitle: 'No new codes right now', noLiveBody: 'Have a look at the expired codes, or check back soon.', seeExpired: 'See expired codes',
  noMatch: 'No codes match these filters', noMatchBody: 'Try another word or clear the filters.', resetFilters: 'Reset filters', copiedToast: 'Copied {code}', openRedeem: 'Open redeem page',
  noExpiryKnown: 'No expiry known', expiredOn: 'Expired {date}',
  cat_premium_currency: 'Premium currency', cat_currency: 'Currency', cat_gacha_ticket: 'Gacha ticket', cat_material: 'Material', cat_exp: 'EXP', cat_stamina: 'Stamina', cat_cosmetic: 'Cosmetic', cat_other: 'Other',
  showing: '{from}–{to} of {total}', codesFound: '{n} {n|code|codes}',
  // games list
  gamesSearch: 'Search games', sortPopular: 'Popular', sortUpdated: 'Recently updated', sortAlpha: 'A–Z', filters: 'Filters', showResults: 'Show results', liveCount: '{n} live',
} as const;

export type Messages = { [K in keyof typeof en]: string };

const vi: Messages = {
  spotlightRegion: 'Nổi bật', spotlightCta: 'Xem code', spotlightSlideOf: '{n} trên {m}', socialOther: 'Trang web',
  justNow: 'vừa xong', minutesAgo: '{n} phút trước', hoursAgo: '{n} giờ trước', daysAgo: '{n} ngày trước', workedScore: '{pct}% dùng được · {n} lượt', platform: 'Nền tảng', server: 'Máy chủ', feedTitle: 'Giftcode mới nhất · {site}', gameTitle: 'Code {name} mới nhất {date}', gameTitleCount: 'Code {name} mới nhất {date} – {n} giftcode còn hạn', gameDescRewards: '{n} giftcode {name} còn hạn, cập nhật {date}: {rewards}. Chép code một chạm.', homeSeoTitle: 'Code mới, giftcode game mới nhất hôm nay | {site}', homeSeoDesc: 'Code mới mỗi ngày cho {games} game như {names}. Chép một chạm, ghi rõ phần thưởng và hạn dùng.', gameDesc: '{n} giftcode {name}, cập nhật {date}. Xem phần thưởng và chép code một chạm.', gameDescEmpty: 'Giftcode {name}. Code mới hiện ở đây ngay khi được xác nhận.', latestSeoTitle: 'Giftcode mới nhất mọi game {date}', latestSeoDesc: 'Tổng hợp giftcode mới nhất còn dùng được của mọi game, mới nhất ở trên, ghi rõ phần thưởng và ngày hết hạn.',
  home: 'Trang chủ', games: 'Game', latest: 'Code mới nhất', trending: 'Đang hot', submit: 'Gửi code', search: 'Tìm game', skip: 'Tới nội dung chính', mainNav: 'Điều hướng chính', menu: 'Menu', close: 'Đóng', theme: 'Đổi giao diện sáng tối', lang: 'Ngôn ngữ', breadcrumb: 'Đường dẫn',
  code: 'Code', codes: 'code', game: 'Game', allGames: 'Tất cả game', viewAll: 'Xem tất cả', empty: 'Chưa có nội dung.', next: 'Sau', pagination: 'Phân trang',
  heroTitle: 'Giftcode mới cho game bạn đang chơi', heroSub: 'Chép code, nhập vào game, nhận thưởng. Mỗi code ghi rõ trạng thái và lần kiểm tra gần nhất.',
  heroSearch: 'Tìm game hoặc code',
  latestEyebrow: 'Vừa thêm', latestSub: 'Code mới nhất của mọi game.',
  animeEyebrow: 'Anime và gacha', animeTitle: 'Game anime', animeSub: 'Code cho các game anime trên điện thoại và PC.', animeAll: 'Tất cả game anime',
  trendingNow: 'Đang hot', trendingEyebrow: 'Nổi bật', trendingSub: 'Các game đang nổi bật trên trang.', newGames: 'Game mới', newGamesSub: 'Vừa được thêm vào trang.', popularGames: 'Game phổ biến',
  browseTitle: 'Tìm theo thể loại', browseSub: 'Chọn một thể loại để xem các game.', gamesCount: 'game',


  copy: 'Sao chép', copied: 'Đã chép', copyFailed: 'Chưa chép được. Hãy bôi đen code và chép bằng tay.', redeem: 'Nhập code trên trang chính thức',
  activeCodes: 'Code còn hạn',
  reward: 'Phần thưởng', expires: 'Hết hạn', published: 'Đăng', region: 'Khu vực', source: 'Nguồn', needs: 'Yêu cầu',
  worked: 'Dùng được', feedbackLabel: 'Code này có dùng được không?', thanks: 'Cảm ơn bạn đã báo cáo!',
  reportExpired: 'Báo hết hạn', reportHint: 'Code không dùng được? Bấm lá cờ bên cạnh để báo hết hạn.', groupWithReward: 'Đã biết phần thưởng', groupCodeOnly: 'Chưa rõ phần thưởng',
  status_UNKNOWN: 'Có thể đã hết hạn',
  today: 'hôm nay', tomorrow: 'ngày mai', inDays: 'còn {n} ngày',
  summaryLive: '{n} code {name} còn hạn', summaryNew: '{n} code mới ngày {date}', summaryRewards: 'Thưởng chính: {rewards}',
  historyTitle: 'Lịch sử cập nhật', historyUpdated: 'Trang cập nhật lần cuối ngày {date}.', historyAdded: 'thêm {n} code: {codes}', historyMore: '{codes} và {n} code khác', historyExpired: '{n} code hết hạn', cadence: 'Trung bình có code mới mỗi {n} ngày.',
  redeemTitle: 'Cách nhập code {name}', redeemStepCount: '{n} bước', channelsTitle: 'Kênh phát code chính thức', opensNewTab: '(mở trong tab mới)', regionVn: 'Việt Nam',
  channelWebsite: 'Trang chủ game', channelDiscord: 'Discord', channelRobloxGroup: 'Nhóm Roblox', channelFacebook: 'Facebook', channelYoutube: 'YouTube', channelX: 'X (Twitter)', channelTiktok: 'TikTok', channelRobloxDescription: 'Mô tả game trên Roblox', channelOther: 'Trang chính thức khác',
  rewardGroup: 'Code {reward} ({n})', rewardGroupShow: 'Xem các code này', altNames: 'Còn gọi là: {names}',
  sponsorOpen: 'Xem thử', browse: 'Khám phá', updated: 'Cập nhật', navThemes: 'Chủ đề', navEcosystems: 'Hệ game', statLive: 'code đang có', aboutGame: 'Giới thiệu', platforms: 'Nền tảng', genres: 'Thể loại', getGame: 'Tải game', related: 'Game liên quan', morePublisher: 'Cùng nhà phát hành {publisher}', hubCount: '{name} · {n} game', allGamesIndex: 'Tất cả game A–Z', expiredBlock: 'Code đã hết hạn ({n})', caseSensitive: 'Nhập code đúng như hiển thị.',
  gamesTitle: 'Tất cả game có giftcode', gamesSub: 'Chọn game để xem code.', filterCategory: 'Thể loại', all: 'Tất cả', noGames: 'Không có game phù hợp. Thử tên khác hoặc bỏ bộ lọc.', clearFilters: 'Bỏ bộ lọc', gamesShown: '{n} game', noCodesYet: 'Chưa có code',
  hubTitle: 'Giftcode game {name}', hubSub: 'Code còn hạn của các game {name}.', hubAnimeTitle: 'Giftcode game anime', hubAnimeSub: 'Giftcode cho game anime và gacha trên điện thoại và PC.', hubVnTitle: 'Giftcode game Việt Nam', hubVnSub: 'Tìm giftcode theo tên game, xem phần thưởng và sao chép mã cho các game phát hành tại Việt Nam.', hubMobileTitle: 'Giftcode game di động', hubMobileSub: 'Code còn hạn của các game trên điện thoại và máy tính bảng.',
  trendingTitle: 'Game đang hot', expiringSoon: 'Sắp hết hạn', expiringSoonSub: 'Nhập ngay kẻo lỡ.', latestList: 'Tất cả code', byGame: 'Theo game', latestResults: '{n} code', latestTitle: 'Giftcode mới nhất', latestSummary: '{codes} code còn hạn từ {games} game', latestFilter: 'Lọc theo game', latestNoMatch: 'Không có code mới nào khớp bộ lọc.', moreCodes: 'Xem thêm {n} code', groupNewCodes: '{n} code', sourceLabel: 'Nguồn',
  searchTitle: 'Tìm code', searchPlaceholder: 'Tên game, code hoặc phần thưởng (vd: Primogems)', searchBtn: 'Tìm', sortBy: 'Sắp xếp', sortNewest: 'Mới nhất', sortExpiring: 'Sắp hết hạn', results: 'kết quả', noResults: 'Không có code nào khớp.',
  rewardText: 'Phần thưởng (không bắt buộc)', rewardHint: 'Code cho gì, ví dụ 60 Nguyên Thạch, 10.000 Mora.', gameHasCodes: 'Đang có {n} code. Xem trước để chắc code của bạn chưa có.', gameNoCodes: 'Game này chưa có code nào trên trang.', viewListed: 'Xem code', reviewTitle: 'Sau khi gửi', reviewStep1: 'Chúng tôi kiểm tra link nguồn và thử code.', reviewStep2: 'Code dùng được sẽ lên trang game, kèm phần thưởng và hạn dùng.', reviewStep3: 'Code không dùng được sẽ bị bỏ. Trang không hiện tên người gửi.', goodCodeTitle: 'Gửi thế nào cho chuẩn', goodCode1: 'Chép đúng từng ký tự, kể cả chữ hoa.', goodCode2: 'Kèm link nơi code được đăng: fanpage, Discord, livestream.', goodCode3: 'Code chưa có trên trang game.', needCodesTitle: 'Game đang chờ code', needCodesSub: 'Chưa có code nào. Chọn một game để gửi.', submitTitle: 'Gửi code', submitHint: 'Thấy code chưa có trong danh sách? Gửi kèm link nguồn. Code sẽ được duyệt trước khi đăng.', sourceUrl: 'Link nguồn (không bắt buộc)', sourceHint: 'Nơi bạn thấy code, ví dụ bài đăng chính thức.', send: 'Gửi', sending: 'Đang gửi…', sent: 'Đã nhận. Biên tập viên sẽ kiểm tra.', sendAnother: 'Gửi code khác', failed: 'Có lỗi xảy ra. Vui lòng thử lại.', tooMany: 'Bạn đã gửi quá nhiều code. Vui lòng thử lại sau.', noAccount: 'Chúng tôi không bao giờ hỏi tài khoản hay mật khẩu game.',
  notFound: 'Không tìm thấy trang', notFoundSub: 'Trang này không tồn tại hoặc đã được chuyển.', errorTitle: 'Chưa tải được trang này', errorSub: 'Vui lòng thử lại sau ít phút.', retry: 'Thử lại',
  ads: 'Quảng cáo', sponsored: 'Được tài trợ', affiliate: 'Liên kết tiếp thị',
  consentTitle: 'Cookie cho quảng cáo và thống kê', consentBody: 'Trang dùng cookie của Google để hiện quảng cáo (nguồn thu nuôi trang) và đếm lượt truy cập. Ở châu Âu cookie tắt cho đến khi bạn cho phép; nơi khác bạn có thể tắt ngay tại đây. Chọn cách nào trang cũng dùng bình thường.', consentAccept: 'Cho phép', consentReject: 'Từ chối', consentMore: 'Chính sách quyền riêng tư', cookieSettings: 'Cài đặt cookie',
  appearance: 'Giao diện', dashboard: 'Trang quản trị', language: 'Ngôn ngữ', about: 'Giới thiệu', contact: 'Liên hệ', privacy: 'Chính sách quyền riêng tư', terms: 'Điều khoản sử dụng', disclaimer: 'Miễn trừ trách nhiệm', explore: 'Khám phá', information: 'Thông tin', footer: 'Trang fan không chính thức. Tên và logo game thuộc về chủ sở hữu. Chúng tôi không bao giờ hỏi tài khoản game của bạn.', updatedOn: 'Cập nhật lần cuối',
  liveCodesStat: '{n} code còn hạn', pageN: 'trang {n}', expiresIn: 'Hết hạn sau {when}', expiresLeftHours: '{n} giờ', expiresLeftDays: '{n} ngày', officialRedeem: 'Trang nhập code chính thức', listHeading: 'Danh sách code',
  tabLive: 'Còn hạn', tabExpired: 'Hết hạn', tabAll: 'Tất cả', codesToolbar: 'Lọc code', codeStatusTabs: 'Trạng thái code', searchCodes: 'Tìm code hoặc phần thưởng', searchCodesShort: 'Tìm code…', rewardFilter: 'Loại phần thưởng', anyReward: 'Tất cả',
  noLiveTitle: 'Chưa có code mới', noLiveBody: 'Xem code đã hết hạn, hoặc quay lại sau nhé.', seeExpired: 'Xem code đã hết hạn',
  noMatch: 'Không có code nào khớp bộ lọc', noMatchBody: 'Thử từ khác hoặc bỏ bộ lọc.', resetFilters: 'Bỏ bộ lọc', copiedToast: 'Đã chép {code}', openRedeem: 'Mở trang nhập code',
  noExpiryKnown: 'Chưa rõ hạn dùng', expiredOn: 'Hết hạn {date}',
  cat_premium_currency: 'Tiền cao cấp', cat_currency: 'Tiền tệ', cat_gacha_ticket: 'Vé quay', cat_material: 'Nguyên liệu', cat_exp: 'Kinh nghiệm', cat_stamina: 'Thể lực', cat_cosmetic: 'Trang phục', cat_other: 'Khác',
  showing: '{from}–{to} trên {total}', codesFound: '{n} code',
  gamesSearch: 'Tìm game', sortPopular: 'Phổ biến', sortUpdated: 'Mới cập nhật', sortAlpha: 'A–Z', filters: 'Bộ lọc', showResults: 'Xem kết quả', liveCount: '{n} còn hạn',
};

const messages: Record<Locale, Messages> = { en, vi };
export const t = (l: Locale): Messages => messages[l];

/** Whether a count reads as one ("1", "1.0"); counts may arrive formatted ("1,234"). */
const isOne = (v: string | number | undefined) => v !== undefined && Number(String(v).replace(/[,.\s]/g, '')) === 1;

/**
 * Fills {name} placeholders in a message, and {n|one|other} with the word that fits the count n
 * ("{n} {n|code|codes}" gives "1 code", "2 codes"). Vietnamese has no plural, so only English uses it.
 */
export const fill = (text: string, values: Record<string, string | number>) =>
  text
    .replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g, (all, key: string, one: string, other: string) => (key in values ? (isOne(values[key]) ? one : other) : all))
    .replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
