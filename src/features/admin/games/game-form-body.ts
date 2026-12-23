import type { GameDetail } from '@/shared/api/contracts/admin';
import type { Schemas } from '@/shared/api/types';
import { LOCALES, STORE_FIELDS, type FormLocale } from './game-options';

/** Field names of the game form. Kept here so the form and the body builder cannot drift apart. */
export const tName = (field: string, l: FormLocale) => `${field}_${l}`;

const text = (f: FormData, key: string) => String(f.get(key) ?? '').trim();

/**
 * FAQ is edited as plain text: blocks separated by a blank line, first line is the question, the rest is the answer.
 * Blocks without an answer are dropped.
 */
export function parseFaq(value: string): { q: string; a: string }[] {
  return value.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => {
    const [q = '', ...rest] = b.split('\n');
    return { q: q.replace(/^(hỏi|q)\s*[:.]\s*/i, '').trim().slice(0, 300), a: rest.join('\n').replace(/^(đáp|a)\s*[:.]\s*/i, '').trim().slice(0, 2000) };
  }).filter((x) => x.q && x.a).slice(0, 20);
}
export const formatFaq = (faq: { q: string; a: string }[] | null | undefined) => (faq ?? []).map((x) => `${x.q}\n${x.a}`).join('\n\n');

export const splitList = (value: string) => value.split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 30);

/** The checkbox that removes a saved language when the form is sent. */
export const removeName = (l: FormLocale) => `removeTranslation_${l}`;

/** The API's own defaults, for a language that has nothing saved yet. */
const NOTHING_KEPT = { requirements: '', releasePattern: '', troubleshooting: [], redeemImages: [] };

/**
 * Request body for POST /games (create) or PATCH /games/:id (edit). When editing, an emptied field is sent as null so it is
 * cleared; when creating it is left out. A language is sent when it has a name, or as null when it is to be removed.
 */
export function gameBody(f: FormData, editing: boolean, saved: GameDetail['translations'] = {}): Schemas['UpdateGameRequest'] & { slug: string } {
  const opt = (key: string) => text(f, key) || (editing ? null : undefined);
  const translations: Schemas['TranslationsBody'] = {};
  for (const { value: l } of LOCALES) {
    if (f.get(removeName(l)) === 'on') { translations[l] = null; continue; }
    const name = text(f, tName('name', l));
    if (!name) continue;
    translations[l] = {
      ...(saved[l]?.kept ?? NOTHING_KEPT),
      name, altNames: splitList(text(f, tName('alt', l))), tagline: text(f, tName('tagline', l)), description: text(f, tName('desc', l)),
      redeemInstructions: text(f, tName('redeem', l)), guide: text(f, tName('guide', l)), faq: parseFaq(String(f.get(tName('faq', l)) ?? '')),
      seoTitle: text(f, tName('seoTitle', l)) || null, seoDescription: text(f, tName('seoDesc', l)) || null,
    };
  }
  const store: Record<string, string | null> = {};
  for (const s of STORE_FIELDS) { const v = text(f, `store_${s.key}`); if (v || editing) store[s.key] = v || null; }
  // one URL per line; a URL may contain a comma, so this is not splitList
  const screenshots = text(f, 'screenshots').split('\n').map((x) => x.trim()).filter(Boolean);
  const unknownAfter = Number(text(f, 'unknownAfterDays'));
  return {
    slug: text(f, 'slug').toLowerCase(), ecosystem: text(f, 'ecosystem') || 'other',
    vnLicense: (text(f, 'vnLicense') || 'unknown') as Schemas['VnLicense'], vnLicenseRef: opt('vnLicenseRef'),
    developer: opt('developer'), publisher: opt('publisher'), releaseDate: opt('releaseDate'),
    officialUrl: opt('officialUrl'), officialRedeemUrl: opt('officialRedeemUrl'), iconUrl: opt('iconUrl'), bannerUrl: opt('bannerUrl'),
    ...((editing || screenshots.length > 0) && { screenshots }), ...(editing && f.get('removeCover') === 'on' && { coverMediaId: null }),
    accentColor: f.get('useAccent') === 'on' ? text(f, 'accent') : editing ? null : undefined,
    codePattern: opt('codePattern'), ...(unknownAfter > 0 && { unknownAfterDays: unknownAfter }),
    codesCaseSensitive: f.get('caseSensitive') === 'on', isTrending: f.get('trending') === 'on', adsEnabled: f.get('ads') === 'on', autoPublishOfficial: f.get('autoPublish') === 'on',
    platformSlugs: f.getAll('platform').map(String), categorySlugs: f.getAll('category').map(String),
    ...(Object.keys(store).length && { store }), ...(Object.keys(translations).length && { translations }),
  };
}
