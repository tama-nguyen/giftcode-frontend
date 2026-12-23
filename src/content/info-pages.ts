import type { Locale } from '@/shared/api/contracts/locale';
import { env } from '@/lib/env';

/**
 * Trust pages. They describe what the code in this repository does today (checked against apps/api and lib/consent.ts).
 * Change the behaviour, change the text, and move `updated`.
 */
export type InfoSlug = 'about' | 'contact' | 'privacy' | 'terms';
export interface InfoSection { title: string; body: string[]; list?: string[] }
export interface InfoPage { title: string; intro: string; sections: InfoSection[] }

export const INFO_UPDATED = '2026-12-23T00:00:00Z';

/** What the pages take from the admin "Site" screen: the name and the Google tools that are set. */
export interface InfoSite { siteName: string; tracking: { gaId: string; adsId: string; gtmId: string } }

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
      ? [`Khi bạn vào lần đầu, trang hỏi bạn có cho phép không. Nếu bạn chưa chọn hoặc từ chối, trang không tải mã của Google. Nếu bạn cho phép, trang tải ${list}. Google có thể đặt cookie và nhận địa chỉ IP, loại trình duyệt và trang bạn xem.`, 'Bạn đổi lựa chọn bất cứ lúc nào ở mục "Cài đặt cookie" cuối trang. Cách Google dùng dữ liệu: policies.google.com/technologies/partner-sites.']
      : ['Trang hiện không tải mã quảng cáo hay thống kê của Google.'] };
  }
  return { title: 'Cookies and Google services', body: list
    ? [`On your first visit we ask for your permission. Until you choose, and if you say no, no Google code is loaded. If you allow it, we load ${list}. Google may set cookies and receive your IP address, browser type and the page you are viewing.`, 'You can change your choice at any time under "Cookie settings" at the bottom of every page. How Google uses the data: policies.google.com/technologies/partner-sites.']
    : ['The site does not currently load any advertising or analytics code from Google.'] };
}

const vi = (name: string, consent: InfoSection): Record<InfoSlug, InfoPage> => ({
  about: {
    title: `Giới thiệu ${name}`, intro: `${name} tổng hợp giftcode của nhiều game vào một chỗ để người chơi tìm, chép và nhập nhanh hơn.`,
    sections: [
      { title: 'Code đến từ đâu', body: ['Code đến từ ba nơi: biên tập viên nhập tay, nguồn công khai được đồng bộ tự động, và người chơi gửi lên. Code người chơi gửi luôn được duyệt trước khi hiện trên trang.'] },
      { title: 'Các trạng thái nghĩa là gì', body: [], list: ['Còn hạn: đã được xác nhận dùng được.', 'Mới cập nhật: vừa có từ nguồn, chưa được xác nhận.', 'Chưa xác minh: đã lâu không có thông tin mới, hoặc có người báo không dùng được.', 'Hết hạn: không còn dùng được, được để riêng ở cuối trang game.'] },
      { title: 'Trang này không phải là gì', body: ['Đây là trang fan, không thuộc nhà phát hành game nào. Trang không bán code, không tạo code và không hỏi tài khoản game của bạn.'] },
      { title: 'Trang được duy trì bằng gì', body: ['Trang có thể hiện quảng cáo và liên kết tiếp thị. Chúng luôn có nhãn riêng và không ảnh hưởng đến việc code nào được đăng.'] },
    ],
  },
  contact: {
    title: 'Liên hệ', intro: 'Góp ý, báo lỗi hoặc yêu cầu về bản quyền.',
    sections: [
      { title: 'Code bị sai hoặc hết hạn', body: ['Cách nhanh nhất là bấm "Không dùng được" ngay dưới code đó ở trang game.'] },
      { title: 'Gửi code mới', body: ['Dùng trang Gửi code. Nhớ kèm link nơi bạn thấy code để chúng tôi kiểm tra nhanh hơn.'] },
      { title: 'Chủ sở hữu game', body: ['Nếu bạn đại diện nhà phát hành và muốn sửa hoặc gỡ nội dung, hãy cho biết đường dẫn trang và nội dung cần sửa.'] },
    ],
  },
  privacy: {
    title: 'Chính sách quyền riêng tư', intro: 'Trang không có tài khoản người chơi và không hỏi tên, email hay tài khoản game của bạn. Dưới đây là những gì thực sự được lưu.',
    sections: [
      { title: 'Khi bạn chép code hoặc tìm kiếm', body: ['Trang ghi lại loại thao tác (chép code, mở trang nhập code, báo cáo), game, code, ngôn ngữ và từ khóa tìm kiếm. Các dòng này không kèm địa chỉ IP hay mã nhận dạng, và bị xóa sau 400 ngày.'] },
      { title: 'Khi bạn báo cáo hoặc gửi code', body: ['Trang lưu nội dung bạn gửi, kèm hai chuỗi băm một chiều tạo từ địa chỉ IP, trình duyệt và một mã ngẫu nhiên trong trình duyệt của bạn. Chuỗi băm dùng để chặn gửi lặp và spam. Cách băm đổi mỗi ngày nên không nối được các ngày với nhau. Trang không lưu địa chỉ IP gốc.'] },
      { title: 'Lưu trong trình duyệt của bạn', body: [], list: ['Lựa chọn giao diện sáng hoặc tối.', 'Lựa chọn về cookie, hỏi lại sau một năm.', 'Một mã ngẫu nhiên, chỉ tạo khi bạn báo cáo hoặc gửi code.'] },
      consent,
      { title: 'Ảnh từ máy chủ khác', body: ['Một số icon game được tải trực tiếp từ máy chủ của Apple, Roblox hoặc nhà phát hành. Khi đó máy chủ ấy thấy địa chỉ IP của bạn, như mọi ảnh trên web. Trang không gửi kèm địa chỉ trang bạn đang xem.'] },
      { title: 'Xóa dữ liệu', body: ['Bạn xóa phần lưu trong trình duyệt bằng cách xóa dữ liệu trang web. Vì không lưu danh tính, chúng tôi không tìm được báo cáo nào là của bạn.'] },
    ],
  },
  terms: {
    title: 'Điều khoản sử dụng', intro: 'Khi dùng trang, bạn đồng ý với các điểm sau.',
    sections: [
      { title: 'Về code', body: ['Code do nhà phát hành game tạo ra và có thể hết hạn, giới hạn khu vực hoặc giới hạn lượt dùng bất cứ lúc nào. Chúng tôi cố gắng ghi đúng trạng thái nhưng không bảo đảm mọi code đều dùng được.'] },
      { title: 'Về nội dung bạn gửi', body: ['Chỉ gửi code đã được công khai. Không gửi thông tin cá nhân, link độc hại hay nội dung vi phạm pháp luật. Chúng tôi có thể sửa, từ chối hoặc xóa nội dung đã gửi.'] },
      { title: 'Sử dụng hợp lý', body: ['Không dùng công cụ tự động để tải hàng loạt, gửi spam hoặc làm gián đoạn trang.'] },
      { title: 'Nhãn hiệu', body: ['Tên game, logo và icon thuộc về chủ sở hữu của chúng và chỉ dùng để nhận biết game. Trang không được nhà phát hành nào tài trợ hay xác nhận, trừ khi có nhãn ghi rõ.'] },
      { title: 'Liên kết ngoài', body: ['Trang dẫn tới trang chính thức, cửa hàng ứng dụng và có thể có liên kết tiếp thị có nhãn. Chúng tôi không chịu trách nhiệm về nội dung của các trang đó.'] },
    ],
  },
});

const en = (name: string, consent: InfoSection): Record<InfoSlug, InfoPage> => ({
  about: {
    title: `About ${name}`, intro: `${name} collects gift codes for many games in one place, so players can find, copy and redeem them faster.`,
    sections: [
      { title: 'Where codes come from', body: ['Codes come from three places: editors who enter them, public sources that are synced automatically, and players who send them in. Codes from players are always reviewed before they appear.'] },
      { title: 'What each status means', body: [], list: ['Active: confirmed to work.', 'New: just picked up from a source, not confirmed yet.', 'Unverified: no fresh information for a while, or players reported a problem.', 'Expired: no longer works, kept apart at the bottom of the game page.'] },
      { title: 'What this site is not', body: ['This is a fan site and does not belong to any game publisher. We do not sell codes, generate codes or ask for your game account.'] },
      { title: 'How the site is paid for', body: ['The site may show ads and affiliate links. They always carry their own label and have no effect on which codes are listed.'] },
    ],
  },
  contact: {
    title: 'Contact', intro: 'Feedback, problems and copyright requests.',
    sections: [
      { title: 'A code is wrong or expired', body: ['The fastest way is the "Didn\'t work" button under that code on the game page.'] },
      { title: 'Send a new code', body: ['Use the Submit a code page. Add a link to where you saw it so we can check it sooner.'] },
      { title: 'Game owners', body: ['If you represent a publisher and want something corrected or removed, tell us the page address and what should change.'] },
    ],
  },
  privacy: {
    title: 'Privacy policy', intro: 'The site has no player accounts and never asks for your name, email or game account. This is what is actually stored.',
    sections: [
      { title: 'When you copy a code or search', body: ['We record the type of action (copy, open the redeem page, report), the game, the code, the language and search words. These rows carry no IP address or identifier and are deleted after 400 days.'] },
      { title: 'When you report or submit a code', body: ['We store what you send, plus two one-way hashes made from your IP address, your browser and a random id kept in your browser. They are used to stop repeat votes and spam. The hashing changes every day, so days cannot be linked together. The original IP address is not stored.'] },
      { title: 'Kept in your browser', body: [], list: ['Your light or dark choice.', 'Your cookie choice, asked again after a year.', 'A random id, created only when you report or submit a code.'] },
      consent,
      { title: 'Pictures from other servers', body: ['Some game icons load directly from servers of Apple, Roblox or the publisher. That server then sees your IP address, as with any picture on the web. We do not pass on the address of the page you are viewing.'] },
      { title: 'Deleting data', body: ['Clear the site data in your browser to remove what is kept there. Because we store no identity, we cannot tell which reports are yours.'] },
    ],
  },
  terms: {
    title: 'Terms of use', intro: 'By using the site you agree to the following.',
    sections: [
      { title: 'About codes', body: ['Codes are made by game publishers and can expire, be limited to a region or run out at any time. We try to show the right status but do not guarantee that every code works.'] },
      { title: 'What you submit', body: ['Send only codes that are already public. Do not send personal information, harmful links or anything illegal. We may edit, refuse or remove what is sent.'] },
      { title: 'Fair use', body: ['Do not use automated tools to download the site in bulk, send spam or disrupt the service.'] },
      { title: 'Trademarks', body: ['Game names, logos and icons belong to their owners and are used only to identify the games. No publisher sponsors or endorses this site unless a label says so.'] },
      { title: 'External links', body: ['We link to official sites and app stores, and there may be labelled affiliate links. We are not responsible for the content of those sites.'] },
    ],
  },
});

export const infoPage = (slug: InfoSlug, locale: Locale, site: InfoSite): InfoPage => ({ vi, en })[locale](site.siteName, consentSection(locale, site))[slug];
