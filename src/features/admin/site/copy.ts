import { useAdminI18n, type AdminLocale } from '../i18n';
import type { ColumnKey, NavKey } from '@/shared/api/admin/navigation';
import type { PageKey, SectionKey, SocialKind } from '@/shared/api/admin/site';

const SOCIAL: Record<SocialKind, string> = { facebook: 'Facebook', x: 'X', youtube: 'YouTube', tiktok: 'TikTok', discord: 'Discord', telegram: 'Telegram', instagram: 'Instagram', other: 'Khác' };

const vi = {
  title: 'Nội dung trang',
  description: 'Thương hiệu, trang chủ, chữ trên từng trang và mã đo lượt truy cập. Trang công khai cập nhật sau khi lưu, thường dưới một phút.',
  ownerOnly: 'Chỉ owner được xem mục này',
  ownerOnlyText: 'Editor nhập và duyệt code; nội dung trang do owner quản lý.',
  tabs: { brand: 'Thương hiệu', home: 'Trang chủ', menus: 'Menu và chân trang', pages: 'Trang', tracking: 'Đo lượt truy cập' },
  save: 'Lưu thay đổi', saved: 'Đã lưu.', unsaved: 'Có thay đổi chưa lưu', undo: 'Hoàn tác',
  stale: 'Người khác vừa lưu nội dung trang', staleText: 'Thay đổi của bạn chưa được lưu. Tải lại để lấy bản mới nhất; những ô người kia đã đổi sẽ hiện theo bản của họ, rồi bạn lưu lại.', reload: 'Tải lại',
  langs: { vi: 'Tiếng Việt', en: 'English' },
  image: { upload: 'Tải ảnh lên', uploadHint: 'PNG, JPEG, WebP hoặc GIF, tối đa 5 MB.', url: 'Đường dẫn ảnh', invalid: 'Ảnh phải là đường dẫn https:// hoặc /media/…', remove: 'Gỡ ảnh', preview: (label: string) => `Xem trước ${label}`, none: 'Chưa có ảnh' },
  brand: {
    identity: 'Nhận diện', identityText: 'Tên trang, logo và ảnh hiện khi chia sẻ liên kết.',
    siteName: 'Tên trang', siteNameError: 'Từ 2 đến 60 ký tự.', logo: 'Logo', og: 'Ảnh chia sẻ mặc định', ogHint: 'Dùng khi một trang chưa có ảnh riêng. Nên là ảnh 1200×630.',
    contact: 'Liên hệ', contactText: 'Hiện ở trang liên hệ và chân trang.',
    email: 'Email liên hệ', emailError: 'Email chưa đúng.', operator: 'Đơn vị vận hành',
    socials: 'Mạng xã hội', socialsText: 'Tối đa 10 liên kết https.', addSocial: 'Thêm liên kết', noSocials: 'Chưa có liên kết nào.', kind: 'Loại', url: 'Đường dẫn', urlError: 'Đường dẫn phải bắt đầu bằng https://', removeSocial: 'Xóa liên kết', social: SOCIAL,
    texts: 'Câu chữ', textsText: 'Câu giới thiệu và ghi chú cuối trang theo từng ngôn ngữ.',
    tagline: 'Câu giới thiệu', footerNote: 'Ghi chú chân trang',
  },
  home: {
    sections: 'Thứ tự các khối', sectionsText: 'Sắp xếp, bật tắt và giới hạn số mục của từng khối trên trang chủ.',
    section: { spotlight: 'Slide nổi bật', trending: 'Đang thịnh hành', latest: 'Code mới nhất', popular: 'Game phổ biến', new_games: 'Game mới', categories: 'Thể loại' } satisfies Record<SectionKey, string>,
    up: (name: string) => `Đưa ${name} lên`, down: (name: string) => `Đưa ${name} xuống`, show: (name: string) => `Hiện khối ${name}`, limit: (name: string) => `Số mục của ${name}`,
  },
  slides: {
    title: 'Slide nổi bật', text: (n: number) => `Ảnh lớn ở đầu trang chủ. Thay đổi ở đây được lưu ngay. ${n}/12 slide.`, add: 'Thêm slide', empty: 'Chưa có slide nào', emptyText: 'Thêm slide đầu tiên để trang chủ có ảnh nổi bật.',
    untitled: 'Chưa có tiêu đề', noGame: 'Không gắn game', enabled: (name: string) => `Hiện slide ${name}`, up: (name: string) => `Đưa slide ${name} lên`, down: (name: string) => `Đưa slide ${name} xuống`,
    edit: (name: string) => `Sửa slide ${name}`, remove: (name: string) => `Xóa slide ${name}`, removeTitle: (name: string) => `Xóa slide "${name}"?`, removeConfirm: 'Xóa', removed: 'Đã xóa slide.', added: 'Đã thêm slide.', turnedOn: 'Đã hiện slide.', turnedOff: 'Đã ẩn slide.', reordered: 'Đã đổi thứ tự.',
    scheduled: 'Chờ đến lịch', ended: 'Đã hết lịch', hidden: 'Đang ẩn', live: 'Đang hiện', thumbnail: (name: string) => `Ảnh slide ${name}`,
  },
  dialog: {
    create: 'Thêm slide', edit: 'Sửa slide', subtitle: 'Chữ để trống ở một ngôn ngữ sẽ lấy từ ngôn ngữ kia.', submitCreate: 'Thêm slide', submitEdit: 'Lưu slide',
    preview: 'Xem trước', game: 'Game', banner: 'Ảnh banner', bannerHint: 'Ảnh ngang 16:9, bắt buộc.', logo: 'Logo trên slide', logoHint: 'Không bắt buộc. Nên là PNG nền trong.',
    kicker: 'Dòng nhãn', heading: 'Tiêu đề', desc: 'Mô tả', cta: 'Chữ trên nút', defaultCta: 'Xem code', ctaUrl: 'Đường dẫn của nút', ctaUrlHint: 'Để trống thì mở trang code của game.', ctaUrlError: 'Bắt đầu bằng https:// hoặc /',
    enabled: 'Hiện slide này', starts: 'Bắt đầu hiện', ends: 'Ngừng hiện', scheduleError: 'Thời điểm ngừng phải sau thời điểm bắt đầu.',
  },
  pages: {
    pick: 'Trang', card: 'Nội dung trang', cardText: 'Tiêu đề và mô tả hiện trên công cụ tìm kiếm; phần còn lại hiện trên trang. Để trống thì dùng chữ mặc định.',
    name: { home: 'Trang chủ', games: 'Danh sách game', latest: 'Code mới nhất', trending: 'Đang thịnh hành', search: 'Tìm kiếm', submit: 'Gửi code', about: 'Giới thiệu', contact: 'Liên hệ', privacy: 'Chính sách riêng tư', terms: 'Điều khoản', disclaimer: 'Miễn trừ trách nhiệm' } satisfies Record<PageKey, string>,
    title: 'Tiêu đề SEO', description: 'Mô tả SEO', heading: 'Tiêu đề trên trang', intro: 'Đoạn mở đầu', body: 'Nội dung', bodyHint: "Dòng trống tách đoạn, '## Tiêu đề' là đề mục, dòng bắt đầu bằng '- ' là danh sách, [chữ](https://…) là liên kết.", privacyHint: 'Phần cookie và dịch vụ Google luôn được trang tự thêm ở cuối theo mã đo đang bật.',
    copyDefault: 'Chép chữ mặc định để sửa', clearBody: 'Dùng lại chữ mặc định', preview: 'Xem trước', hidePreview: 'Ẩn xem trước',
    og: 'Ảnh chia sẻ của trang', ogHint: 'Để trống thì dùng ảnh mặc định.', save: 'Lưu trang',
  },
  menus: {
    sidebar: 'Menu bên trái', sidebarText: 'Kéo để đổi thứ tự. Menu trên điện thoại dùng cùng danh sách này. Đổi ngôn ngữ và giao diện luôn nằm cuối menu.',
    footer: 'Chân trang', footerText: 'Tối đa 4 cột, mỗi cột 8 liên kết. Trên máy tính, các trang thông tin và liên kết riêng hiện ở cuối menu bên trái.',
    kind: { home: 'Trang chủ', games: 'Game', latest: 'Code mới nhất', trending: 'Đang hot', genre: 'Nhóm thể loại', theme: 'Nhóm chủ đề', ecosystem: 'Nhóm hệ game', search: 'Tìm kiếm', submit: 'Gửi code', about: 'Giới thiệu', contact: 'Liên hệ', privacy: 'Chính sách quyền riêng tư', terms: 'Điều khoản sử dụng', disclaimer: 'Miễn trừ trách nhiệm' } satisfies Record<NavKey, string>,
    column: { explore: 'Khám phá', genres: 'Thể loại', information: 'Thông tin' } satisfies Record<ColumnKey, string>,
    genresText: 'Tự lấy 5 thể loại nhiều game nhất.', required: 'Bắt buộc hiện',
    addLink: 'Thêm liên kết', editLink: 'Sửa liên kết', ownLink: 'Liên kết riêng', newLink: 'Liên kết mới', addColumn: 'Thêm cột', editColumn: 'Sửa cột', ownColumn: 'Cột riêng', newColumn: 'Cột mới',
    name: 'Tên', emptyName: (name: string) => `Để trống thì dùng tên mặc định "${name}".`, url: 'Đường dẫn', urlHint: 'https://… hoặc một trang của web này, ví dụ /games/roblox. Không nhận link cờ bạc, cá cược.', urlError: 'Dùng https:// hoặc đường dẫn bắt đầu bằng một dấu /', apply: 'Xong', reset: 'Về mặc định',
    show: (name: string) => `Hiện ${name}`, edit: (name: string) => `Sửa ${name}`, remove: (name: string) => `Xóa ${name}`, before: (name: string) => `Đưa cột ${name} lên trước`, after: (name: string) => `Đưa cột ${name} ra sau`,
  },
  tracking: {
    title: 'Mã đo lượt truy cập', text: 'Thẻ tải cho mọi khách; cookie Google theo Consent Mode (EEA, Anh, Thuỵ Sĩ mặc định tắt). Để trống ô nào thì tắt thẻ đó.',
    consent: 'Khách từ chối cookie thì thẻ vẫn tải nhưng được báo không dùng cookie.',
    fields: {
      ga4MeasurementId: { label: 'Google Analytics 4', hint: 'Mã đo lường, dạng G-XXXXXXXX. Đếm lượt xem và hành vi trên trang.' },
      googleAdsId: { label: 'Google Ads', hint: 'Mã chuyển đổi, dạng AW-123456789.' },
      googleAdsLabel: { label: 'Nhãn chuyển đổi Google Ads', hint: '6 đến 40 ký tự gồm chữ, số, gạch ngang hoặc gạch dưới.' },
      gtmContainerId: { label: 'Google Tag Manager', hint: 'Mã vùng chứa, dạng GTM-XXXXXXX.' },
    },
    invalid: 'Sai định dạng.',
  },
};

export type SiteCopy = typeof vi;

const en: SiteCopy = {
  title: 'Site content',
  description: 'Brand, home page, page texts and visitor tracking ids. The public site updates after saving, usually within a minute.',
  ownerOnly: 'Owners only',
  ownerOnlyText: 'Editors add and review codes; site content is managed by the owner.',
  tabs: { brand: 'Brand', home: 'Home page', menus: 'Menus and footer', pages: 'Pages', tracking: 'Tracking' },
  save: 'Save changes', saved: 'Saved.', unsaved: 'Unsaved changes', undo: 'Discard',
  stale: 'Someone else saved the site content', staleText: 'Your change was not saved. Reload to get the latest version; fields they changed show their values, then save again.', reload: 'Reload',
  langs: { vi: 'Tiếng Việt', en: 'English' },
  image: { upload: 'Upload image', uploadHint: 'PNG, JPEG, WebP or GIF, up to 5 MB.', url: 'Image URL', invalid: 'Use an https:// or /media/… URL', remove: 'Remove image', preview: (label) => `Preview of ${label}`, none: 'No image' },
  brand: {
    identity: 'Identity', identityText: 'Site name, logo and the image shown when a link is shared.',
    siteName: 'Site name', siteNameError: '2 to 60 characters.', logo: 'Logo', og: 'Default share image', ogHint: 'Used when a page has none of its own. Best at 1200×630.',
    contact: 'Contact', contactText: 'Shown on the contact page and in the footer.',
    email: 'Contact email', emailError: 'Not a valid email.', operator: 'Operator name',
    socials: 'Social links', socialsText: 'Up to 10 https links.', addSocial: 'Add link', noSocials: 'No links yet.', kind: 'Kind', url: 'URL', urlError: 'The URL must start with https://', removeSocial: 'Remove link', social: { ...SOCIAL, other: 'Other' },
    texts: 'Texts', textsText: 'Tagline and footer note in each language.',
    tagline: 'Tagline', footerNote: 'Footer note',
  },
  home: {
    sections: 'Section order', sectionsText: 'Order, switch and limit each block of the home page.',
    section: { spotlight: 'Spotlight', trending: 'Trending', latest: 'Latest codes', popular: 'Popular games', new_games: 'New games', categories: 'Categories' },
    up: (name) => `Move ${name} up`, down: (name) => `Move ${name} down`, show: (name) => `Show ${name}`, limit: (name) => `Item limit of ${name}`,
  },
  slides: {
    title: 'Spotlight slides', text: (n) => `The large banner at the top of the home page. Changes here save at once. ${n}/12 slides.`, add: 'Add slide', empty: 'No slides yet', emptyText: 'Add the first slide to give the home page a banner.',
    untitled: 'Untitled', noGame: 'No game', enabled: (name) => `Show slide ${name}`, up: (name) => `Move slide ${name} up`, down: (name) => `Move slide ${name} down`,
    edit: (name) => `Edit slide ${name}`, remove: (name) => `Delete slide ${name}`, removeTitle: (name) => `Delete slide "${name}"?`, removeConfirm: 'Delete', removed: 'Slide deleted.', added: 'Slide added.', turnedOn: 'Slide shown.', turnedOff: 'Slide hidden.', reordered: 'Order saved.',
    scheduled: 'Scheduled', ended: 'Ended', hidden: 'Hidden', live: 'Live', thumbnail: (name) => `Image of slide ${name}`,
  },
  dialog: {
    create: 'Add slide', edit: 'Edit slide', subtitle: 'A text left empty in one language is taken from the other.', submitCreate: 'Add slide', submitEdit: 'Save slide',
    preview: 'Preview', game: 'Game', banner: 'Banner image', bannerHint: 'Wide 16:9 image, required.', logo: 'Slide logo', logoHint: 'Optional. A transparent PNG works best.',
    kicker: 'Kicker', heading: 'Title', desc: 'Description', cta: 'Button label', defaultCta: 'View codes', ctaUrl: 'Button link', ctaUrlHint: 'Left empty, it opens the game’s codes page.', ctaUrlError: 'Start with https:// or /',
    enabled: 'Show this slide', starts: 'Starts', ends: 'Ends', scheduleError: 'The end must be after the start.',
  },
  pages: {
    pick: 'Page', card: 'Page content', cardText: 'Title and description appear in search engines; the rest appears on the page. Empty fields use the default text.',
    name: { home: 'Home', games: 'Games', latest: 'Latest codes', trending: 'Trending', search: 'Search', submit: 'Submit a code', about: 'About', contact: 'Contact', privacy: 'Privacy', terms: 'Terms', disclaimer: 'Disclaimer' },
    title: 'SEO title', description: 'SEO description', heading: 'Page heading', intro: 'Intro', body: 'Body', bodyHint: "A blank line separates paragraphs, '## Title' is a heading, lines starting with '- ' form a list, [text](https://…) is a link.", privacyHint: 'The section on cookies and Google services is always added at the end, from the tracking ids that are on.',
    copyDefault: 'Start from the default text', clearBody: 'Use the default text again', preview: 'Preview', hidePreview: 'Hide preview',
    og: 'Page share image', ogHint: 'Left empty, the default image is used.', save: 'Save page',
  },
  menus: {
    sidebar: 'Side menu', sidebarText: 'Drag to reorder. The phone menu uses the same list. Language and appearance always come last.',
    footer: 'Footer', footerText: 'Up to 4 columns of 8 links. On desktop, information pages and your own links appear at the foot of the side menu.',
    kind: { home: 'Home', games: 'Games', latest: 'Latest codes', trending: 'Trending', genre: 'Genre group', theme: 'Theme group', ecosystem: 'Platform group', search: 'Search', submit: 'Submit a code', about: 'About', contact: 'Contact', privacy: 'Privacy policy', terms: 'Terms of use', disclaimer: 'Disclaimer' },
    column: { explore: 'Explore', genres: 'Genres', information: 'Information' },
    genresText: 'Takes the 5 genres with the most games.', required: 'Always shown',
    addLink: 'Add link', editLink: 'Edit link', ownLink: 'Your own link', newLink: 'New link', addColumn: 'Add column', editColumn: 'Edit column', ownColumn: 'Your own column', newColumn: 'New column',
    name: 'Name', emptyName: (name) => `Left empty, the default name "${name}" is used.`, url: 'Address', urlHint: 'https://… or a page of this site, such as /games/roblox. No gambling links.', urlError: 'Use https:// or a path starting with one /', apply: 'Done', reset: 'Use defaults',
    show: (name) => `Show ${name}`, edit: (name) => `Edit ${name}`, remove: (name) => `Remove ${name}`, before: (name) => `Move column ${name} earlier`, after: (name) => `Move column ${name} later`,
  },
  tracking: {
    title: 'Visitor tracking ids', text: 'Tags load only after the visitor accepts cookies. An empty field turns that tag off.',
    consent: 'Tags load only after the visitor accepts cookies.',
    fields: {
      ga4MeasurementId: { label: 'Google Analytics 4', hint: 'Measurement id, like G-XXXXXXXX. Counts page views and behaviour.' },
      googleAdsId: { label: 'Google Ads', hint: 'Conversion id, like AW-123456789.' },
      googleAdsLabel: { label: 'Google Ads conversion label', hint: '6 to 40 letters, digits, hyphens or underscores.' },
      gtmContainerId: { label: 'Google Tag Manager', hint: 'Container id, like GTM-XXXXXXX.' },
    },
    invalid: 'Wrong format.',
  },
};

const COPY: Record<AdminLocale, SiteCopy> = { vi, en };
export const useSiteCopy = () => COPY[useAdminI18n().locale];
