import { describe, expect, it } from 'vitest';
import { consentSection, editableText, infoBody, infoPage } from './info-pages';

const none = { gaId: '', adsId: '', gtmId: '' };
const text = (s: { body: string[] }) => s.body.join(' ');

describe('consentSection', () => {
  it('says nothing is loaded when no tool is set', () => {
    expect(text(consentSection('en', { tracking: none }, ''))).toContain('does not currently load');
    expect(text(consentSection('vi', { tracking: none }, ''))).toContain('không tải');
  });

  it('names only the tools that are set', () => {
    const body = text(consentSection('en', { tracking: { gaId: 'G-1', adsId: '', gtmId: '' } }, ''));
    expect(body).toContain('We load Google Analytics to count visits on every visit.');
    expect(body).not.toMatch(/Google Ads|Tag Manager|AdSense/);
  });

  it('lists every tool in both languages', () => {
    for (const locale of ['vi', 'en'] as const) {
      const body = text(consentSection(locale, { tracking: { gaId: 'G-1', adsId: 'AW-1', gtmId: 'GTM-1' } }, 'ca-pub-1'));
      for (const tool of ['AdSense', 'Google Analytics', 'Google Ads ', 'Google Tag Manager']) expect(body).toContain(tool);
    }
  });
});

describe('infoPage', () => {
  it('uses the site name saved in admin', () => {
    expect(infoPage('about', 'en', { siteName: 'My Codes', tracking: none }).title).toBe('About My Codes');
  });
});

describe('removal requests', () => {
  it('names the published email and the time limit on the contact and disclaimer pages', () => {
    for (const slug of ['contact', 'disclaimer'] as const) {
      const body = infoPage(slug, 'en', { siteName: 'S', contactEmail: 'a@b.co', tracking: none }).sections.flatMap((s) => s.body).join(' ');
      expect(body).toContain('a@b.co');
      expect(body).toContain('7 working days');
    }
  });

  it('promises no address when none is published', () => {
    const body = infoPage('disclaimer', 'vi', { siteName: 'S', tracking: none }).sections.flatMap((s) => s.body).join(' ');
    expect(body).toContain('trang Liên hệ');
    expect(body).not.toContain('@');
  });
});

describe('contact page', () => {
  it('opens with the published email in both languages', () => {
    for (const locale of ['vi', 'en'] as const) {
      const first = infoPage('contact', locale, { siteName: 'S', contactEmail: 'oicai107@gmail.com', tracking: none }).sections[0];
      expect(first?.body.join(' ')).toContain('oicai107@gmail.com');
    }
  });

  it('never ships a placeholder address', () => {
    for (const locale of ['vi', 'en'] as const) for (const slug of ['about', 'contact', 'disclaimer', 'privacy', 'terms'] as const) {
      expect(JSON.stringify(infoPage(slug, locale, { siteName: 'S', contactEmail: null, tracking: none }))).not.toMatch(/example\.(com|org)|@/);
    }
  });
});

describe('the owner\'s own text', () => {
  const site = { siteName: 'S', tracking: { gaId: 'G-1', adsId: '', gtmId: '' } };

  it('replaces the built-in text, but the privacy page keeps saying what Google loads', () => {
    expect(infoBody('about', 'en', site, 'Mine')).toBe('Mine');
    const privacy = infoBody('privacy', 'en', site, 'Mine');
    expect(privacy).toMatch(/^Mine\n\n## Cookies and Google services/);
    expect(privacy).toContain('Google Analytics');
  });

  it('starts from the built-in text, without the part the site adds itself', () => {
    const text = editableText('privacy', 'en', site);
    expect(text).toContain('## When you copy a code or search');
    expect(text).toContain('- Your light or dark choice.');
    expect(text).not.toContain('Google Analytics');
  });
});
