import { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from '@/shared/api/contracts/locale';

export { DEFAULT_LOCALE, LOCALES, isLocale };
export type { Locale };

const en = {
  spotlightRegion: 'Featured', spotlightCta: 'View codes', spotlightSlideOf: '{n} of {m}', socialOther: 'Website',
  newBadge: 'New', justNow: 'just now', minutesAgo: '{n} min ago', hoursAgo: '{n} h ago', daysAgo: '{n} days ago', postedAgo: 'Posted {time}', noReward: 'Reward not listed', workedScore: '{pct}% worked · {n} votes', platform: 'Platform', server: 'Server', expiryLeft: 'Time left until expiry', rssFeed: 'RSS: latest codes', feedTitle: 'Latest gift codes · {site}', gameTitle: '{name} Codes ({date})', gameDesc: '{n} working {name} codes, checked {date}. Copy in one tap and see how to redeem.', gameDescEmpty: 'Gift codes for {name} and how to redeem them. New codes show up here as soon as they are confirmed.', latestSeoTitle: 'Latest gift codes for every game ({date})', latestSeoDesc: 'Newest working gift codes across all games, newest first, each with its reward and expiry date.',
  // navigation and shared words
  home: 'Home', games: 'Games', latest: 'Latest codes', trending: 'Trending', submit: 'Submit a code', search: 'Search games', skip: 'Skip to content', mainNav: 'Main', menu: 'Menu', close: 'Close', theme: 'Switch light and dark', lang: 'Language', breadcrumb: 'Breadcrumb',
  code: 'Code', codes: 'codes', game: 'Game', allGames: 'All games', viewAll: 'View all', empty: 'Nothing here yet.', prev: 'Previous', next: 'Next', pagination: 'Pages', newTab: 'opens in a new tab',
  // home
  heroTitle: 'Fresh gift codes for the games you play', heroSub: 'Copy a code, redeem it in the game, collect the reward. Every code shows its status and when it was last checked.',
  heroSearch: 'Find a game or code', heroFact1: 'No sign-up', heroFact2: 'Copy in one tap', heroFact3: 'Expired codes kept apart',
  latestEyebrow: 'Just added', latestSub: 'The newest codes across every game.',
  animeEyebrow: 'Anime and gacha', animeTitle: 'Anime games', animeSub: 'Codes for the anime games on your phone and PC.', animeAll: 'All anime games',
  trendingNow: 'Trending now', trendingEyebrow: 'Popular', trendingSub: 'Games in the spotlight right now.', newGames: 'New games', newGamesSub: 'Recently added to the site.', popularGames: 'Popular games',
  browseTitle: 'Browse by type', browseSub: 'Pick a type to see its games.', gamesCount: 'games',
  howEyebrow: 'How it works', howTitle: 'From code to reward in three steps',
  how1Title: 'Copy the code', how1Body: 'Find your game and tap copy. The code goes to your clipboard exactly as written.', how2Title: 'Redeem it', how2Body: 'Follow the steps on the game page, or open the official redeem page when the game has one.', how3Title: 'Tell us if it worked', how3Body: 'Your report helps the next player know whether a code is still good.',
  submitCta: 'Found a code we do not have?', submitCtaBody: 'Send it with a link to where you saw it. We review it before it goes live.',
  // codes
  copy: 'Copy', copied: 'Copied', copyAll: 'Copy all', copyFailed: 'Could not copy. Select the code and copy it by hand.', copyCode: 'Copy code', viewGame: 'Game page', redeem: 'Redeem on the official site', howToRedeem: 'How to redeem',
  activeCodes: 'Active codes', expiredCodes: 'Expired codes', noCodes: 'No active codes right now. Check back soon.', noCodesHint: 'Codes will appear here as soon as we have one.',
  reward: 'Rewards', expires: 'Expires', published: 'Published', lastChecked: 'Last checked', region: 'Region', source: 'Source', needs: 'Requires',
  worked: 'It worked', didntWork: "Didn't work", feedbackLabel: 'Did this code work?', thanks: 'Thanks for the report!',
  reportExpired: 'Report expired', reportHint: "A code didn't redeem? Tap “Report expired” on it so we can check and mark it for everyone.",
  status_ACTIVE: 'Active', status_ANNOUNCED: 'New', status_UNKNOWN: 'Unverified', status_EXPIRED: 'Expired',
  today: 'today', tomorrow: 'tomorrow', inDays: 'in {n} days', neverExpires: 'No known expiry', topRewards: 'What you can get',
  // game page
  heroCodes: 'codes', statLive: 'codes live', statExpiring: 'expiring in 3 days', aboutGame: 'About', gameInfo: 'Game info', links: 'Links', developer: 'Developer', publisher: 'Publisher', releaseDate: 'Release date', platforms: 'Platforms', genres: 'Type', updated: 'Updated', officialSite: 'Official site', getGame: 'Get the game', guideTitle: 'Player guide', faq: 'FAQ', related: 'Related games', showExpired: 'Show', expiredBlock: 'Expired codes ({n})', caseSensitive: 'Enter codes exactly as shown.',
  // games list
  gamesTitle: 'All games with gift codes', gamesSub: 'Pick your game to see its codes and how to redeem them.', filterGames: 'Filter by name', filterEcosystem: 'Platform', filterCategory: 'Type', all: 'All', noGames: 'No games match. Try another name or clear the filters.', clearFilters: 'Clear filters', gamesShown: '{n} games', noCodesYet: 'No codes yet',
  hubTitle: '{name} games with gift codes', hubSub: 'Codes and redeem steps for {name} games.', hubAnimeTitle: 'Anime game codes', hubAnimeSub: 'Gift codes for anime and gacha games on mobile and PC, with redeem steps for each game.',
  trendingTitle: 'Trending games', latestStatNew: 'New in 24 hours', latestStatGames: 'Games with new codes', latestStatExpiring: 'Expiring in 24 hours', latestStatLive: 'Working codes', expiringSoon: 'Expiring soon', expiringSoonSub: 'Redeem these before they go.', latestList: 'All codes', byGame: 'By game', latestResults: '{n} codes', latestTitle: 'Latest gift codes', latestPageSub: 'The newest codes across every game, most recent first.', latestSummary: '{codes} new codes from {games} games', latestWindow: 'Time window', win24h: '24 hours', win7d: '7 days', winAll: 'All', latestFilter: 'Filter by game', latestNoMatch: 'No new codes match these filters.', moreCodes: '{n} more codes', groupNewCodes: '{n} new codes', groupNewest: 'newest {time}', codeDetails: 'Code details', sourceLabel: 'Source',
  // search
  searchTitle: 'Search codes', searchPlaceholder: 'Game, code or reward (e.g. Primogems)', searchBtn: 'Search', filterStatus: 'Status', statusLive: 'Working', statusExpired: 'Expired', statusAll: 'All', sortBy: 'Sort by', sortNewest: 'Newest', sortExpiring: 'Expiring soon', results: 'results', noResults: 'No codes match your search.',
  // submit
  rewardText: 'Rewards (optional)', rewardHint: 'What the code gives, e.g. 60 Primogems, 10,000 Mora.', gameHasCodes: '{n} codes listed now. Check they do not include yours.', gameNoCodes: 'No codes listed for this game yet.', viewListed: 'View codes', reviewTitle: 'What happens next', reviewStep1: 'We check the source link and try the code.', reviewStep2: 'If it works, it goes on the game page with its reward and expiry.', reviewStep3: 'If it does not, it is dropped. Nothing is shown with your name.', goodCodeTitle: 'A good submission', goodCode1: 'The code exactly as written, capitals included.', goodCode2: 'A link to where it was posted: official page, Discord, livestream.', goodCode3: 'Not already on the game page.', needCodesTitle: 'Games waiting for codes', needCodesSub: 'Nothing listed yet. Pick one to start.', submitTitle: 'Submit a code', submitHint: 'Found a code that is not listed? Send it with a source link. Submissions are reviewed before publishing.', sourceUrl: 'Source link (optional)', sourceHint: 'Where you saw the code, for example the official post.', send: 'Send', sending: 'Sending…', sent: 'Received. A reviewer will check it.', sendAnother: 'Send another', failed: 'Something went wrong. Try again later.', tooMany: 'You have sent too many codes. Please try again later.', noAccount: 'We never ask for your game account or password.',
  // errors
  notFound: 'Page not found', notFoundSub: 'This page does not exist or was moved.', errorTitle: 'This page could not load', errorSub: 'Please try again in a moment.', retry: 'Try again',
  // ads, consent, footer
  ads: 'Advertisement', sponsored: 'Sponsored', affiliate: 'Affiliate link',
  consentTitle: 'Cookies for ads and statistics', consentBody: 'With your permission we use Google cookies to show ads, which pay for this site, and to count visits. Say no and the site works the same.', consentAccept: 'Allow', consentReject: 'Reject', consentMore: 'Privacy policy', cookieSettings: 'Cookie settings',
  appearance: 'Appearance', language: 'Language', about: 'About', contact: 'Contact', privacy: 'Privacy policy', terms: 'Terms of use', disclaimer: 'Disclaimer', explore: 'Explore', information: 'Information', footer: 'Unofficial fan site. Game names and logos belong to their owners. We never ask for your game account.', updatedOn: 'Last updated',
  // game page flow
  groupUnknown: 'Date not known', liveCodesStat: '{n} live codes', expiresIn: 'Expires in {when}', expiresLeftHours: '{n} h', expiresLeftDays: '{n} days', officialRedeem: 'Official redeem page', listHeading: 'Codes', pageN: 'Page {n}', showExpiredTab: 'Expired codes', newOnly: 'New code', resultsFor: 'Results for “{q}”', perPage: 'per page',
  tabLive: 'Live', tabExpired: 'Expired', tabAll: 'All', codesToolbar: 'Filter codes', codeStatusTabs: 'Code status', searchCodes: 'Search code or reward', searchCodesShort: 'Search codes…', rewardFilter: 'Reward type', anyReward: 'All',
  groupToday: 'Today', groupYesterday: 'Yesterday', noLiveTitle: 'No new codes right now', noLiveBody: 'Have a look at the expired codes, or check back soon.', seeExpired: 'See expired codes',
  noMatch: 'No codes match these filters', noMatchBody: 'Try another word or clear the filters.', resetFilters: 'Reset filters', loadMore: 'Load more', copiedToast: 'Copied {code}', openRedeem: 'Open redeem page',
  copiedBefore: 'Copied before', lastNewCode: 'Last new code {time}', noExpiryKnown: 'No expiry known', expiresWhen: 'Expires {when}', expiredOn: 'Expired {date}', reliable_official: 'Official source', reliable_trusted: 'Trusted source', reliable_community: 'Community source', reliable_unverified: 'Unverified source',
  cat_premium_currency: 'Premium currency', cat_currency: 'Currency', cat_gacha_ticket: 'Gacha ticket', cat_material: 'Material', cat_exp: 'EXP', cat_stamina: 'Stamina', cat_cosmetic: 'Cosmetic', cat_other: 'Other',
  showing: '{from}–{to} of {total}', codesFound: '{n} codes',
  // games list
  gamesSearch: 'Search games', sortPopular: 'Popular', sortUpdated: 'Recently updated', sortAlpha: 'A–Z', filters: 'Filters', showResults: 'Show results', newestCode: 'New code {time}', liveCount: '{n} live',
} as const;

export type Messages = { [K in keyof typeof en]: string };

const vi: Messages = {
  spotlightRegion: 'Nổi bật', spotlightCta: 'Xem code', spotlightSlideOf: '{n} trên {m}', socialOther: 'Trang web',
  newBadge: 'Mới', justNow: 'vừa xong', minutesAgo: '{n} phút trước', hoursAgo: '{n} giờ trước', daysAgo: '{n} ngày trước', postedAgo: 'Đăng {time}', noReward: 'Chưa ghi phần thưởng', workedScore: '{pct}% dùng được · {n} lượt', platform: 'Nền tảng', server: 'Máy chủ', expiryLeft: 'Thời gian còn lại trước khi hết hạn', rssFeed: 'RSS: code mới nhất', feedTitle: 'Giftcode mới nhất · {site}', gameTitle: 'Code {name} mới nhất {date}', gameDesc: '{n} giftcode {name} còn dùng được, kiểm tra {date}. Chép code một chạm, kèm cách nhập code.', gameDescEmpty: 'Giftcode {name} và cách nhập code. Code mới hiện ở đây ngay khi được xác nhận.', latestSeoTitle: 'Giftcode mới nhất mọi game {date}', latestSeoDesc: 'Tổng hợp giftcode mới nhất còn dùng được của mọi game, mới nhất ở trên, ghi rõ phần thưởng và ngày hết hạn.',
  home: 'Trang chủ', games: 'Game', latest: 'Code mới nhất', trending: 'Đang hot', submit: 'Gửi code', search: 'Tìm game', skip: 'Tới nội dung chính', mainNav: 'Điều hướng chính', menu: 'Menu', close: 'Đóng', theme: 'Đổi giao diện sáng tối', lang: 'Ngôn ngữ', breadcrumb: 'Đường dẫn',
  code: 'Code', codes: 'code', game: 'Game', allGames: 'Tất cả game', viewAll: 'Xem tất cả', empty: 'Chưa có nội dung.', prev: 'Trước', next: 'Sau', pagination: 'Phân trang', newTab: 'mở tab mới',
  heroTitle: 'Giftcode mới cho game bạn đang chơi', heroSub: 'Chép code, nhập vào game, nhận thưởng. Mỗi code ghi rõ trạng thái và lần kiểm tra gần nhất.',
  heroSearch: 'Tìm game hoặc code', heroFact1: 'Không cần đăng ký', heroFact2: 'Chép một chạm', heroFact3: 'Code hết hạn để riêng',
  latestEyebrow: 'Vừa thêm', latestSub: 'Code mới nhất của mọi game.',
  animeEyebrow: 'Anime và gacha', animeTitle: 'Game anime', animeSub: 'Code cho các game anime trên điện thoại và PC.', animeAll: 'Tất cả game anime',
  trendingNow: 'Đang hot', trendingEyebrow: 'Nổi bật', trendingSub: 'Các game đang nổi bật trên trang.', newGames: 'Game mới', newGamesSub: 'Vừa được thêm vào trang.', popularGames: 'Game phổ biến',
  browseTitle: 'Tìm theo thể loại', browseSub: 'Chọn một thể loại để xem các game.', gamesCount: 'game',
  howEyebrow: 'Cách hoạt động', howTitle: 'Từ code đến phần thưởng trong ba bước',
  how1Title: 'Chép code', how1Body: 'Tìm game của bạn rồi bấm sao chép. Code được chép đúng từng ký tự.', how2Title: 'Nhập code', how2Body: 'Làm theo các bước ở trang game, hoặc mở trang nhập code chính thức nếu game có.', how3Title: 'Báo kết quả', how3Body: 'Báo cáo của bạn giúp người sau biết code còn dùng được hay không.',
  submitCta: 'Biết code mà trang chưa có?', submitCtaBody: 'Gửi kèm link nơi bạn thấy code. Chúng tôi duyệt trước khi đăng.',
  copy: 'Sao chép', copied: 'Đã chép', copyAll: 'Chép tất cả', copyFailed: 'Chưa chép được. Hãy bôi đen code và chép bằng tay.', copyCode: 'Sao chép code', viewGame: 'Trang game', redeem: 'Nhập code trên trang chính thức', howToRedeem: 'Cách nhập code',
  activeCodes: 'Code còn hạn', expiredCodes: 'Code hết hạn', noCodes: 'Hiện chưa có code còn hạn. Hãy quay lại sau.', noCodesHint: 'Khi có code mới, code sẽ hiện ở đây.',
  reward: 'Phần thưởng', expires: 'Hết hạn', published: 'Đăng', lastChecked: 'Kiểm tra lần cuối', region: 'Khu vực', source: 'Nguồn', needs: 'Yêu cầu',
  worked: 'Dùng được', didntWork: 'Không dùng được', feedbackLabel: 'Code này có dùng được không?', thanks: 'Cảm ơn bạn đã báo cáo!',
  reportExpired: 'Báo hết hạn', reportHint: 'Nhập code không được? Bấm “Báo hết hạn” ngay trên code đó để đội ngũ kiểm tra và cập nhật cho mọi người.',
  status_ACTIVE: 'Còn hạn', status_ANNOUNCED: 'Mới cập nhật', status_UNKNOWN: 'Chưa xác minh', status_EXPIRED: 'Hết hạn',
  today: 'hôm nay', tomorrow: 'ngày mai', inDays: 'còn {n} ngày', neverExpires: 'Chưa rõ hạn', topRewards: 'Bạn nhận được gì',
  heroCodes: 'code', statLive: 'code đang có', statExpiring: 'hết hạn trong 3 ngày', aboutGame: 'Giới thiệu', gameInfo: 'Thông tin game', links: 'Liên kết', developer: 'Nhà phát triển', publisher: 'Nhà phát hành', releaseDate: 'Ngày ra mắt', platforms: 'Nền tảng', genres: 'Thể loại', updated: 'Cập nhật', officialSite: 'Trang chính thức', getGame: 'Tải game', guideTitle: 'Hướng dẫn cho người chơi', faq: 'Câu hỏi thường gặp', related: 'Game liên quan', showExpired: 'Xem', expiredBlock: 'Code đã hết hạn ({n})', caseSensitive: 'Nhập code đúng như hiển thị.',
  gamesTitle: 'Tất cả game có giftcode', gamesSub: 'Chọn game để xem code và cách nhập.', filterGames: 'Lọc theo tên', filterEcosystem: 'Hệ game', filterCategory: 'Thể loại', all: 'Tất cả', noGames: 'Không có game phù hợp. Thử tên khác hoặc bỏ bộ lọc.', clearFilters: 'Bỏ bộ lọc', gamesShown: '{n} game', noCodesYet: 'Chưa có code',
  hubTitle: 'Giftcode game {name}', hubSub: 'Code và cách nhập code cho các game {name}.', hubAnimeTitle: 'Giftcode game anime', hubAnimeSub: 'Giftcode cho game anime và gacha trên điện thoại, PC, kèm cách nhập code của từng game.',
  trendingTitle: 'Game đang hot', latestStatNew: 'Code mới trong 24 giờ', latestStatGames: 'Game có code mới', latestStatExpiring: 'Hết hạn trong 24 giờ', latestStatLive: 'Code đang dùng được', expiringSoon: 'Sắp hết hạn', expiringSoonSub: 'Nhập ngay kẻo lỡ.', latestList: 'Tất cả code', byGame: 'Theo game', latestResults: '{n} code', latestTitle: 'Giftcode mới nhất', latestPageSub: 'Code mới của mọi game, mới nhất ở trên.', latestSummary: '{codes} code mới từ {games} game', latestWindow: 'Khoảng thời gian', win24h: '24 giờ', win7d: '7 ngày', winAll: 'Tất cả', latestFilter: 'Lọc theo game', latestNoMatch: 'Không có code mới nào khớp bộ lọc.', moreCodes: 'Xem thêm {n} code', groupNewCodes: '{n} code mới', groupNewest: 'mới nhất {time}', codeDetails: 'Chi tiết code', sourceLabel: 'Nguồn',
  searchTitle: 'Tìm code', searchPlaceholder: 'Tên game, code hoặc phần thưởng (vd: Primogems)', searchBtn: 'Tìm', filterStatus: 'Trạng thái', statusLive: 'Còn dùng được', statusExpired: 'Hết hạn', statusAll: 'Tất cả', sortBy: 'Sắp xếp', sortNewest: 'Mới nhất', sortExpiring: 'Sắp hết hạn', results: 'kết quả', noResults: 'Không có code nào khớp.',
  rewardText: 'Phần thưởng (không bắt buộc)', rewardHint: 'Code cho gì, ví dụ 60 Nguyên Thạch, 10.000 Mora.', gameHasCodes: 'Đang có {n} code. Xem trước để chắc code của bạn chưa có.', gameNoCodes: 'Game này chưa có code nào trên trang.', viewListed: 'Xem code', reviewTitle: 'Sau khi gửi', reviewStep1: 'Chúng tôi kiểm tra link nguồn và thử code.', reviewStep2: 'Code dùng được sẽ lên trang game, kèm phần thưởng và hạn dùng.', reviewStep3: 'Code không dùng được sẽ bị bỏ. Trang không hiện tên người gửi.', goodCodeTitle: 'Gửi thế nào cho chuẩn', goodCode1: 'Chép đúng từng ký tự, kể cả chữ hoa.', goodCode2: 'Kèm link nơi code được đăng: fanpage, Discord, livestream.', goodCode3: 'Code chưa có trên trang game.', needCodesTitle: 'Game đang chờ code', needCodesSub: 'Chưa có code nào. Chọn một game để gửi.', submitTitle: 'Gửi code', submitHint: 'Thấy code chưa có trong danh sách? Gửi kèm link nguồn. Code sẽ được duyệt trước khi đăng.', sourceUrl: 'Link nguồn (không bắt buộc)', sourceHint: 'Nơi bạn thấy code, ví dụ bài đăng chính thức.', send: 'Gửi', sending: 'Đang gửi…', sent: 'Đã nhận. Biên tập viên sẽ kiểm tra.', sendAnother: 'Gửi code khác', failed: 'Có lỗi xảy ra. Vui lòng thử lại.', tooMany: 'Bạn đã gửi quá nhiều code. Vui lòng thử lại sau.', noAccount: 'Chúng tôi không bao giờ hỏi tài khoản hay mật khẩu game.',
  notFound: 'Không tìm thấy trang', notFoundSub: 'Trang này không tồn tại hoặc đã được chuyển.', errorTitle: 'Chưa tải được trang này', errorSub: 'Vui lòng thử lại sau ít phút.', retry: 'Thử lại',
  ads: 'Quảng cáo', sponsored: 'Được tài trợ', affiliate: 'Liên kết tiếp thị',
  consentTitle: 'Cookie cho quảng cáo và thống kê', consentBody: 'Nếu bạn cho phép, trang dùng cookie của Google để hiện quảng cáo (nguồn thu nuôi trang) và đếm lượt truy cập. Từ chối thì trang vẫn dùng bình thường.', consentAccept: 'Cho phép', consentReject: 'Từ chối', consentMore: 'Chính sách quyền riêng tư', cookieSettings: 'Cài đặt cookie',
  appearance: 'Giao diện', language: 'Ngôn ngữ', about: 'Giới thiệu', contact: 'Liên hệ', privacy: 'Chính sách quyền riêng tư', terms: 'Điều khoản sử dụng', disclaimer: 'Miễn trừ trách nhiệm', explore: 'Khám phá', information: 'Thông tin', footer: 'Trang fan không chính thức. Tên và logo game thuộc về chủ sở hữu. Chúng tôi không bao giờ hỏi tài khoản game của bạn.', updatedOn: 'Cập nhật lần cuối',
  groupUnknown: 'Không rõ ngày', liveCodesStat: '{n} code còn hạn', expiresIn: 'Hết hạn sau {when}', expiresLeftHours: '{n} giờ', expiresLeftDays: '{n} ngày', officialRedeem: 'Trang nhập code chính thức', listHeading: 'Danh sách code', pageN: 'Trang {n}', showExpiredTab: 'Code đã hết hạn', newOnly: 'Code mới', resultsFor: 'Kết quả cho “{q}”', perPage: 'mỗi trang',
  tabLive: 'Còn hạn', tabExpired: 'Hết hạn', tabAll: 'Tất cả', codesToolbar: 'Lọc code', codeStatusTabs: 'Trạng thái code', searchCodes: 'Tìm code hoặc phần thưởng', searchCodesShort: 'Tìm code…', rewardFilter: 'Loại phần thưởng', anyReward: 'Tất cả',
  groupToday: 'Hôm nay', groupYesterday: 'Hôm qua', noLiveTitle: 'Chưa có code mới', noLiveBody: 'Xem code đã hết hạn, hoặc quay lại sau nhé.', seeExpired: 'Xem code đã hết hạn',
  noMatch: 'Không có code nào khớp bộ lọc', noMatchBody: 'Thử từ khác hoặc bỏ bộ lọc.', resetFilters: 'Bỏ bộ lọc', loadMore: 'Xem thêm', copiedToast: 'Đã chép {code}', openRedeem: 'Mở trang nhập code',
  copiedBefore: 'Đã copy', lastNewCode: 'Code mới nhất {time}', noExpiryKnown: 'Chưa rõ hạn dùng', expiresWhen: 'Hết hạn {when}', expiredOn: 'Hết hạn {date}', reliable_official: 'Nguồn chính thức', reliable_trusted: 'Nguồn tin cậy', reliable_community: 'Nguồn cộng đồng', reliable_unverified: 'Nguồn chưa xác minh',
  cat_premium_currency: 'Tiền cao cấp', cat_currency: 'Tiền tệ', cat_gacha_ticket: 'Vé quay', cat_material: 'Nguyên liệu', cat_exp: 'Kinh nghiệm', cat_stamina: 'Thể lực', cat_cosmetic: 'Trang phục', cat_other: 'Khác',
  showing: '{from}–{to} trên {total}', codesFound: '{n} code',
  gamesSearch: 'Tìm game', sortPopular: 'Phổ biến', sortUpdated: 'Mới cập nhật', sortAlpha: 'A–Z', filters: 'Bộ lọc', showResults: 'Xem kết quả', newestCode: 'Code mới {time}', liveCount: '{n} còn hạn',
};

const messages: Record<Locale, Messages> = { en, vi };
export const t = (l: Locale): Messages => messages[l];

/** Fills {name} placeholders in a message. */
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));

/** Picks the visitor's language from Accept-Language: Vietnamese if listed first among supported, else the default (English). */
export function pickLocale(header: string | null): Locale {
  for (const part of (header ?? '').split(',')) {
    const tag = part.split(';')[0]!.trim().toLowerCase().split('-')[0]!;
    if (isLocale(tag)) return tag;
  }
  return DEFAULT_LOCALE;
}
