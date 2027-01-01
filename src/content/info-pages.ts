import type { Locale } from '@/shared/api/contracts/locale';
import { env } from '@/lib/env';

/**
 * Trust pages. They describe what the code does today (checked 2026-12-28; Google section 2027-01-01 against the FastAPI backend: event purge
 * after 400 days, hashed IPs in feedback, the 30-day "may be expired" rule; and lib/consent.ts).
 * Change the behaviour, change the text, and move `updated`.
 */
export const INFO_SLUGS = ['about', 'contact', 'disclaimer', 'privacy', 'terms'] as const;
export type InfoSlug = (typeof INFO_SLUGS)[number];
export const isInfoSlug = (key: string): key is InfoSlug => (INFO_SLUGS as readonly string[]).includes(key);
export interface InfoSection { title: string; body: string[]; list?: string[] }
export interface InfoPage { title: string; intro: string; sections: InfoSection[] }

export const INFO_UPDATED = '2027-01-01T00:00:00Z';

/** What the pages take from the admin "Site" screen: the name, the contact email and the Google tools that are set. */
export interface InfoSite { siteName: string; contactEmail?: string | null; tracking: { gaId: string; adsId: string; gtmId: string } }

/** How long the operator has to answer a removal request; the contact and disclaimer pages promise it. */
export const TAKEDOWN_DAYS = 7;

const TOOLS: Record<Locale, { adsense: string; ga: string; googleAds: string; gtm: string; and: string }> = {
  vi: { adsense: 'Google AdSense để hiện quảng cáo', ga: 'Google Analytics để đếm lượt truy cập', googleAds: 'Google Ads để đo chuyển đổi từ quảng cáo', gtm: 'Google Tag Manager để quản lý các thẻ đo lường', and: ' và ' },
  en: { adsense: 'Google AdSense to show ads', ga: 'Google Analytics to count visits', googleAds: 'Google Ads conversion measurement to see which ads work', gtm: 'Google Tag Manager to manage measurement tags', and: ' and ' },
};

/** The privacy section about Google: names each tool that is set, or says none is loaded. */
export function consentSection(locale: Locale, { tracking }: Pick<InfoSite, 'tracking'>, adsenseClient: string = env.adsenseClient): InfoSection {
  const words = TOOLS[locale];
  const used = [adsenseClient && words.adsense, tracking.gaId && words.ga, tracking.adsId && words.googleAds, tracking.gtmId && words.gtm].filter((x): x is string => Boolean(x));
  const list = used.length > 1 ? `${used.slice(0, -1).join(', ')}${words.and}${used.at(-1)}` : used[0];
  if (locale === 'vi') {
    return { title: 'Cookie và dịch vụ của Google', body: list
      ? [`Trang tải ${list} mỗi khi bạn vào. Google nhận địa chỉ IP, loại trình duyệt và trang bạn xem.`, 'Nếu bạn ở Khu vực Kinh tế Châu Âu, Anh hoặc Thuỵ Sĩ, cookie quảng cáo và thống kê của Google tắt cho đến khi bạn cho phép. Ở nơi khác, các cookie này bật cho đến khi bạn từ chối.', 'Khi cookie đang tắt, mã của Google vẫn được tải và quảng cáo vẫn có thể hiện, nhưng chúng tôi báo cho Google không dùng cookie quảng cáo, thống kê và không cá nhân hoá quảng cáo.', 'Bạn đổi lựa chọn bất cứ lúc nào ở mục "Cài đặt cookie" cuối trang. Cách Google dùng dữ liệu: policies.google.com/technologies/partner-sites.']
      : ['Trang hiện không tải mã quảng cáo hay thống kê của Google.'] };
  }
  return { title: 'Cookies and Google services', body: list
    ? [`We load ${list} on every visit. Google receives your IP address, browser type and the page you are viewing.`, 'In the European Economic Area, the United Kingdom and Switzerland, Google advertising and analytics cookies stay off until you allow them. Elsewhere they are on until you reject them.', 'While cookies are off, Google code still loads and ads may still show, but we tell Google not to use advertising or analytics cookies and not to personalise ads.', 'You can change your choice at any time under "Cookie settings" at the bottom of every page. How Google uses the data: policies.google.com/technologies/partner-sites.']
    : ['The site does not currently load any advertising or analytics code from Google.'] };
}

/** How to ask for content to be removed. Without a published email the address is not promised. */
function takedown(locale: Locale, email: string | null | undefined): InfoSection {
  if (locale === 'vi') {
    return { title: 'Yêu cầu gỡ nội dung', body: [
      email ? `Chủ sở hữu quyền hoặc người đại diện gửi yêu cầu tới ${email}, kèm đường dẫn trang, nội dung cần gỡ và căn cứ cho thấy bạn có quyền.` : 'Chủ sở hữu quyền hoặc người đại diện gửi yêu cầu qua địa chỉ ở trang Liên hệ, kèm đường dẫn trang, nội dung cần gỡ và căn cứ cho thấy bạn có quyền.',
      `Chúng tôi trả lời và xử lý trong ${TAKEDOWN_DAYS} ngày làm việc.`,
    ] };
  }
  return { title: 'Asking for content to be removed', body: [
    email ? `Rights owners or their representatives can write to ${email} with the page address, what should be removed and why you hold the rights to it.` : 'Rights owners or their representatives can use the address on the Contact page, with the page address, what should be removed and why you hold the rights to it.',
    `We answer and act within ${TAKEDOWN_DAYS} working days.`,
  ] };
}

/** The contact page's first section: the address when one is published, else where to look for it. */
function writeTo(locale: Locale, email: string | null | undefined): InfoSection {
  if (locale === 'vi') {
    return { title: 'Email', body: email
      ? [`Viết cho chúng tôi tại ${email}. Chúng tôi đọc mọi thư và thường trả lời trong 2 ngày làm việc. Hãy ghi tên game và đường dẫn trang để chúng tôi xử lý nhanh hơn.`]
      : ['Địa chỉ email sẽ được đăng ở đây. Trong lúc chờ, hãy dùng nút "Báo hết hạn" hoặc trang Gửi code.'] };
  }
  return { title: 'Email', body: email
    ? [`Write to us at ${email}. We read every message and usually answer within 2 working days. Include the game name and the page address so we can act faster.`]
    : ['An email address will be published here. Until then, use the "Report expired" button or the Submit a code page.'] };
}

const vi = (name: string, consent: InfoSection, removal: InfoSection, mail: InfoSection): Record<InfoSlug, InfoPage> => ({
  about: {
    title: `Giới thiệu ${name}`, intro: `${name} gom giftcode của hàng trăm game mobile, PC và Roblox vào một chỗ: mở trang game, chép code, nhập vào game là xong.`,
    sections: [
      { title: `${name} làm gì`, body: ['Mỗi game có một trang riêng, trên cùng là các code còn dùng được, mỗi code ghi rõ phần thưởng và hạn dùng nếu biết. Code đã hết hạn được để riêng ở cuối trang để bạn không mất thời gian thử lại.', 'Trang có bản tiếng Việt và tiếng Anh. Người chơi ở Việt Nam thấy tiếng Việt, người chơi ở nước khác thấy tiếng Anh, và ai cũng đổi được bằng nút ngôn ngữ.'] },
      { title: 'Code đến từ đâu', body: ['Code được lấy từ nơi nhà phát hành công bố: trang chủ và fanpage chính thức, Discord, livestream, sự kiện trong game. Biên tập viên nhập và kiểm tra trước khi đăng. Người chơi cũng có thể gửi code qua trang Gửi code; code gửi lên luôn được duyệt trước khi hiện.', 'Không phải code nào cũng được thử trong game trước khi đăng. Vì vậy mỗi code có nhãn trạng thái và nút để bạn báo lại.'] },
      { title: 'Các trạng thái nghĩa là gì', body: [], list: ['Còn dùng: code đang có hiệu lực theo nguồn công bố hoặc theo báo cáo của người chơi.', 'Có thể đã hết hạn: đã hơn 30 ngày không có ai xác nhận lại. Code vẫn có thể dùng được, cứ thử.', 'Hết hạn: nhà phát hành ghi đã hết hạn, đã qua ngày hết hạn, hoặc nhiều người chơi báo không dùng được.'] },
      { title: 'Bạn giúp được gì', body: ['Bấm nút thích khi code dùng được và nút cờ khi code báo lỗi. Mỗi lượt bấm giúp trạng thái của code đúng hơn cho người đến sau.'] },
      { title: `${name} không phải là gì`, body: ['Đây là trang do người hâm mộ làm, không thuộc nhà phát hành nào. Chúng tôi không bán code, không tạo code, không hỏi mật khẩu hay tài khoản game của bạn. Nếu một trang nào đó tự nhận là chúng tôi và hỏi những thông tin này, đó không phải chúng tôi.'] },
      { title: 'Trang được duy trì bằng gì', body: ['Trang có thể hiện quảng cáo và liên kết tài trợ. Chúng luôn được gắn nhãn, không chen giữa các code và không ảnh hưởng đến việc code nào được đăng. Chúng tôi không đặt quảng cáo cờ bạc.'] },
    ],
  },
  contact: {
    title: 'Liên hệ', intro: `Góp ý, báo lỗi, hợp tác hoặc yêu cầu về bản quyền với ${name}.`,
    sections: [
      mail,
      { title: 'Code sai hoặc đã hết hạn', body: ['Cách nhanh nhất là bấm nút cờ ngay cạnh code đó ở trang game. Không cần viết thư.'] },
      { title: 'Gửi code mới', body: ['Dùng trang Gửi code và kèm link nơi bạn thấy code (bài đăng, video, Discord). Code có nguồn được duyệt nhanh hơn.'] },
      { title: 'Quảng cáo và hợp tác', body: ['Nhà phát hành muốn đăng code chính thức, hoặc đối tác muốn đặt quảng cáo, hãy gửi email kèm tên game và thời gian dự kiến.'] },
      { title: 'Chúng tôi không hỗ trợ được', body: [], list: ['Nạp tiền, hoàn tiền hay lỗi thanh toán trong game.', 'Khôi phục, mở khóa hoặc mua bán tài khoản game.', 'Phần thưởng không về sau khi nhập code: việc này chỉ nhà phát hành giải quyết được.'] },
      removal,
    ],
  },
  disclaimer: {
    title: 'Miễn trừ trách nhiệm', intro: `${name} là trang độc lập do người hâm mộ làm. Đọc kỹ trước khi dùng.`,
    sections: [
      { title: 'Không liên kết với nhà phát hành', body: [`${name} không thuộc, không được tài trợ và không được xác nhận bởi nhà phát triển hay nhà phát hành game nào, trừ khi nội dung có nhãn ghi rõ.`] },
      { title: 'Nhãn hiệu và hình ảnh', body: ['Tên game, logo, icon, ảnh bìa và ảnh chụp màn hình thuộc về chủ sở hữu của chúng. Chúng tôi chỉ dùng chúng để giúp bạn nhận ra game.'] },
      { title: 'Không bảo đảm code còn dùng được', body: ['Code có thể hết hạn, giới hạn khu vực, máy chủ, cấp độ hoặc hết lượt bất cứ lúc nào mà không báo trước. Thông tin trên trang có thể chậm hoặc sai. Chúng tôi không bảo đảm bạn nhận được phần thưởng và không chịu trách nhiệm về thiệt hại phát sinh khi dùng code.'] },
      { title: 'Quảng cáo và liên kết ngoài', body: ['Quảng cáo, thẻ tài trợ và liên kết tiếp thị luôn có nhãn. Khi bạn bấm vào, bạn rời trang này và chịu điều khoản của trang đích.'] },
      removal,
    ],
  },
  privacy: {
    title: 'Chính sách quyền riêng tư', intro: 'Trang không có tài khoản người chơi và không bao giờ hỏi tên, email, số điện thoại hay tài khoản game của bạn. Dưới đây là toàn bộ những gì được lưu.',
    sections: [
      { title: 'Khi bạn chép code hoặc tìm kiếm', body: ['Trang ghi lại loại thao tác (chép code, mở trang nhập code, báo cáo, xem hoặc đóng thẻ tài trợ), game, code, ngôn ngữ và từ khóa tìm kiếm, để biết code nào hữu ích. Các dòng này không kèm địa chỉ IP hay mã nhận dạng, và tự xóa sau 400 ngày.'] },
      { title: 'Khi bạn báo cáo hoặc gửi code', body: ['Trang lưu nội dung bạn gửi, kèm hai chuỗi băm một chiều tạo từ địa chỉ IP, trình duyệt và một mã ngẫu nhiên trong trình duyệt của bạn. Chuỗi băm chỉ dùng để chặn bấm lặp và spam; cách băm đổi mỗi ngày nên không nối được các ngày với nhau. Trang không lưu địa chỉ IP gốc.'] },
      { title: 'Lưu trong trình duyệt của bạn', body: [], list: ['Lựa chọn giao diện sáng hoặc tối.', 'Ngôn ngữ bạn chọn bằng nút đổi ngôn ngữ, giữ một năm.', 'Lựa chọn về cookie, hỏi lại sau một năm.', 'Một mã ngẫu nhiên, chỉ tạo khi bạn báo cáo hoặc gửi code.', 'Số lần chép code trong ngày và lần gần nhất bạn thấy hoặc đóng thẻ tài trợ, để thẻ không hiện quá một lần mỗi ngày. Số này không gửi về máy chủ.'] },
      consent,
      { title: 'Ảnh từ máy chủ khác', body: ['Một số icon và ảnh game được tải trực tiếp từ máy chủ của Apple, Google Play, Roblox hoặc nhà phát hành. Khi đó máy chủ ấy thấy địa chỉ IP của bạn, như với mọi ảnh trên web. Trang không gửi kèm địa chỉ trang bạn đang xem.'] },
      { title: 'Chia sẻ dữ liệu', body: ['Chúng tôi không bán, không cho thuê và không chia sẻ dữ liệu ở trên với ai, trừ khi cơ quan có thẩm quyền yêu cầu theo pháp luật Việt Nam.'] },
      { title: 'Xóa dữ liệu và câu hỏi', body: ['Bạn xóa phần lưu trong trình duyệt bằng cách xóa dữ liệu trang web. Vì không lưu danh tính, chúng tôi không tìm được báo cáo nào là của bạn. Mọi câu hỏi về quyền riêng tư, hãy gửi qua địa chỉ ở trang Liên hệ.'] },
    ],
  },
  terms: {
    title: 'Điều khoản sử dụng', intro: `Khi dùng ${name}, bạn đồng ý với các điều dưới đây.`,
    sections: [
      { title: 'Về code', body: ['Code do nhà phát hành game tạo ra và có thể hết hạn, giới hạn khu vực hoặc giới hạn lượt dùng bất cứ lúc nào. Chúng tôi cố gắng ghi đúng trạng thái nhưng không bảo đảm mọi code đều dùng được. Phần thưởng do nhà phát hành trao, không phải chúng tôi.'] },
      { title: 'Về nội dung bạn gửi', body: ['Chỉ gửi code đã được công khai. Không gửi thông tin cá nhân, mật khẩu, link độc hại hay nội dung vi phạm pháp luật. Khi gửi, bạn cho phép chúng tôi đăng, sửa hoặc từ chối nội dung đó.'] },
      { title: 'Sử dụng hợp lý', body: ['Bạn được xem và chép code để dùng cho chính mình. Không dùng bot, công cụ tự động hay dịch vụ thu thập để tải dữ liệu hàng loạt, không sao chép danh sách code để đăng lại ở nơi khác, không gửi spam hay làm gián đoạn trang. Chúng tôi có thể chặn truy cập vi phạm.'] },
      { title: 'Nhãn hiệu', body: ['Tên game, logo và icon thuộc về chủ sở hữu của chúng và chỉ dùng để nhận biết game. Không nhà phát hành nào tài trợ hay xác nhận trang này, trừ khi có nhãn ghi rõ.'] },
      { title: 'Liên kết ngoài', body: ['Trang dẫn tới trang chính thức, cửa hàng ứng dụng và có thể có liên kết tài trợ có nhãn. Chúng tôi không chịu trách nhiệm về nội dung của các trang đó.'] },
      { title: 'Giới hạn trách nhiệm', body: ['Trang được cung cấp như hiện có. Trong phạm vi pháp luật cho phép, chúng tôi không chịu trách nhiệm về mất mát phát sinh từ việc dùng code, dùng trang hoặc trang bị gián đoạn.'] },
      { title: 'Thay đổi và luật áp dụng', body: ['Điều khoản có thể được cập nhật; ngày cập nhật ghi ở cuối trang. Điều khoản này theo pháp luật Việt Nam.'] },
    ],
  },
});

const en = (name: string, consent: InfoSection, removal: InfoSection, mail: InfoSection): Record<InfoSlug, InfoPage> => ({
  about: {
    title: `About ${name}`, intro: `${name} puts the gift codes of hundreds of mobile, PC and Roblox games in one place: open the game, copy a code, redeem it, done.`,
    sections: [
      { title: `What ${name} does`, body: ['Every game has its own page. Codes that still work come first, each with its rewards and, when known, its expiry date. Expired codes are kept apart at the bottom, so you do not waste time trying them again.', 'The site is in Vietnamese and English. Players in Vietnam see Vietnamese, everyone else sees English, and anyone can switch with the language button.'] },
      { title: 'Where codes come from', body: ['Codes come from where publishers announce them: official sites and pages, Discord, livestreams and in-game events. Editors enter and check them before they go up. Players can also send codes through the Submit a code page, and every submission is reviewed before it appears.', 'Not every code is tried in the game before it is listed. That is why each code has a status label and buttons to report back.'] },
      { title: 'What each status means', body: [], list: ['Live: the code works according to its source or to player reports.', 'May be expired: nobody has confirmed it for more than 30 days. It may still work, so give it a try.', 'Expired: the publisher says it has ended, its end date has passed, or many players report it no longer works.'] },
      { title: 'How you can help', body: ['Tap the thumbs-up when a code works and the flag when it fails. Every tap makes the status more accurate for the next player.'] },
      { title: `What ${name} is not`, body: ['This is a fan-made site and does not belong to any publisher. We do not sell codes, generate codes or ask for your password or game account. If a site claiming to be us asks for these, it is not us.'] },
      { title: 'How the site is paid for', body: ['The site may show ads and sponsored links. They are always labelled, never placed between codes and have no effect on which codes are listed. We never run gambling ads.'] },
    ],
  },
  contact: {
    title: 'Contact', intro: `Feedback, problems, partnerships or copyright requests for ${name}.`,
    sections: [
      mail,
      { title: 'A code is wrong or expired', body: ['The fastest way is the flag button next to that code on the game page. No email needed.'] },
      { title: 'Send a new code', body: ['Use the Submit a code page and add a link to where you saw it (a post, video or Discord message). Codes with a source are reviewed faster.'] },
      { title: 'Advertising and partnerships', body: ['Publishers who want to share official codes, and partners who want to advertise, can email us with the game name and the dates they have in mind.'] },
      { title: 'What we cannot help with', body: [], list: ['Top-ups, refunds or payment problems in a game.', 'Recovering, unlocking, buying or selling game accounts.', 'A reward that did not arrive after redeeming: only the publisher can fix that.'] },
      removal,
    ],
  },
  disclaimer: {
    title: 'Disclaimer', intro: `${name} is an independent site made by fans. Please read this before using it.`,
    sections: [
      { title: 'Not affiliated with any publisher', body: [`${name} is not owned, sponsored or endorsed by any game developer or publisher unless a label says so.`] },
      { title: 'Trademarks and pictures', body: ['Game names, logos, icons, cover art and screenshots belong to their owners. We use them only to help you recognise the game.'] },
      { title: 'No guarantee that a code works', body: ['Codes can expire, be limited to a region, server or level, or run out at any time without notice. What the site shows may be late or wrong. We do not guarantee that you receive a reward and are not liable for any loss from using a code.'] },
      { title: 'Ads and external links', body: ['Ads, sponsor cards and affiliate links are always labelled. When you follow one you leave this site and the terms of the other site apply.'] },
      removal,
    ],
  },
  privacy: {
    title: 'Privacy policy', intro: 'The site has no player accounts and never asks for your name, email, phone number or game account. This is everything that is stored.',
    sections: [
      { title: 'When you copy a code or search', body: ['We record the type of action (copy, open the redeem page, report, see or close a sponsor card), the game, the code, the language and search words, to learn which codes are useful. These rows carry no IP address or identifier and are deleted automatically after 400 days.'] },
      { title: 'When you report or submit a code', body: ['We store what you send, plus two one-way hashes made from your IP address, your browser and a random id kept in your browser. They are used only to stop repeat taps and spam; the hashing changes every day, so days cannot be linked together. The original IP address is not stored.'] },
      { title: 'Kept in your browser', body: [], list: ['Your light or dark choice.', 'The language you pick with the language switch, kept for a year.', 'Your cookie choice, asked again after a year.', 'A random id, created only when you report or submit a code.', 'How many codes you copied today and when you last saw or closed a sponsor card, so it appears at most once a day. This is not sent to our server.'] },
      consent,
      { title: 'Pictures from other servers', body: ['Some game icons and pictures load directly from servers of Apple, Google Play, Roblox or the publisher. That server then sees your IP address, as with any picture on the web. We do not pass on the address of the page you are viewing.'] },
      { title: 'Sharing', body: ['We do not sell, rent or share the data above with anyone, unless a competent authority requires it under Vietnamese law.'] },
      { title: 'Deleting data and questions', body: ['Clear the site data in your browser to remove what is kept there. Because we store no identity, we cannot tell which reports are yours. For any privacy question, use the address on the Contact page.'] },
    ],
  },
  terms: {
    title: 'Terms of use', intro: `By using ${name} you agree to the following.`,
    sections: [
      { title: 'About codes', body: ['Codes are made by game publishers and can expire, be limited to a region or run out at any time. We try to show the right status but do not guarantee that every code works. Rewards are given by the publisher, not by us.'] },
      { title: 'What you submit', body: ['Send only codes that are already public. Do not send personal information, passwords, harmful links or anything illegal. By sending, you allow us to publish, edit or refuse it.'] },
      { title: 'Fair use', body: ['You may view and copy codes for your own use. Do not use bots, automated tools or scraping services to download data in bulk, do not copy the code lists to republish them elsewhere, and do not send spam or disrupt the site. We may block access that breaks these rules.'] },
      { title: 'Trademarks', body: ['Game names, logos and icons belong to their owners and are used only to identify the games. No publisher sponsors or endorses this site unless a label says so.'] },
      { title: 'External links', body: ['We link to official sites and app stores, and there may be labelled sponsored links. We are not responsible for the content of those sites.'] },
      { title: 'Limitation of liability', body: ['The site is provided as is. To the extent the law allows, we are not liable for any loss from using a code, using the site or the site being unavailable.'] },
      { title: 'Changes and governing law', body: ['These terms may be updated; the date at the bottom shows the latest change. They are governed by the laws of Vietnam.'] },
    ],
  },
});

export const infoPage = (slug: InfoSlug, locale: Locale, site: InfoSite): InfoPage =>
  ({ vi, en })[locale](site.siteName, consentSection(locale, site), takedown(locale, site.contactEmail), writeTo(locale, site.contactEmail))[slug];

/** Sections in the markup of shared/rich-text/parse.ts, which both the page and the admin's text box read. */
export const sectionsText = (sections: InfoSection[]) =>
  sections.map((s) => [`## ${s.title}`, ...s.body, ...(s.list ? [s.list.map((x) => `- ${x}`).join('\n')] : [])].join('\n\n')).join('\n\n');

/**
 * The built-in body for the owner to start from. The privacy page leaves out the Google section: the site
 * always adds it from the tools that are on, so the policy cannot say something else.
 */
export function editableText(slug: InfoSlug, locale: Locale, site: InfoSite): string {
  const { title } = consentSection(locale, site);
  return sectionsText(infoPage(slug, locale, site).sections.filter((s) => s.title !== title));
}

/** What the page shows: the owner's body when there is one, else the built-in text. */
export function infoBody(slug: InfoSlug, locale: Locale, site: InfoSite, own: string | null | undefined): string {
  if (!own) return sectionsText(infoPage(slug, locale, site).sections);
  return slug === 'privacy' ? `${own}\n\n${sectionsText([consentSection(locale, site)])}` : own;
}
