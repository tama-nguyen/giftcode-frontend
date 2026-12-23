'use client';

import { saveProfile as sendProfile, SITE_LOCALES, type SiteProfile } from '@/shared/api/admin/site';
import { Panel } from '@/ui/panel';
import { PageSections, SettingsSection } from '../shared/page-section';
import { useSiteCopy } from './copy';
import { LimitedInput } from './limited-input';
import { ImageField } from './image-field';
import { validEmail, validHttpsUrl, validImageUrl } from './rules';
import { SaveBar } from './save-bar';
import { SocialsField } from './socials-field';
import { useDraft } from './use-draft';
import { useStaleSave } from './use-stale-save';

/** Brand, contact, social links and the site-wide lines. The home sections are left as saved. */
export function BrandTab({ profile, onSaved, onStale }: { profile: SiteProfile; onSaved: () => Promise<void>; onStale: () => void }) {
  const c = useSiteCopy();
  // the version stays out of the draft, or saving the other card would throw away what is being typed here
  const { homeSections, updatedAt, ...brand } = profile;
  const draft = useDraft(brand);
  const { save: saveProfile, busy } = useStaleSave(sendProfile, onSaved, onStale);
  const v = draft.value;
  const nameOk = v.siteName.trim().length >= 2;
  const canSave = nameOk && validEmail(v.contactEmail) && validImageUrl(v.logoUrl) && validImageUrl(v.ogImageUrl) && v.socials.every((s) => validHttpsUrl(s.url));
  const save = () => saveProfile({ ...v, homeSections, updatedAt });
  return (
    <PageSections>
      <SettingsSection id="brand-identity" title={c.brand.identity} description={c.brand.identityText}>
        <Panel>
          <LimitedInput limit={60} label={c.brand.siteName} value={v.siteName} onChange={(siteName) => draft.patch({ siteName })} isRequired status={nameOk ? undefined : { type: 'error', message: c.brand.siteNameError }} />
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <ImageField label={c.brand.logo} value={v.logoUrl} onChange={(logoUrl) => draft.patch({ logoUrl })} alt={`${c.brand.logo} ${v.siteName}`} ratio={1} />
            <ImageField label={c.brand.og} description={c.brand.ogHint} value={v.ogImageUrl} onChange={(ogImageUrl) => draft.patch({ ogImageUrl })} alt={v.siteName || c.brand.og} ratio={1200 / 630} />
          </div>
        </Panel>
      </SettingsSection>
      <SettingsSection id="brand-contact" title={c.brand.contact} description={c.brand.contactText}>
        <Panel>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <LimitedInput limit={200} label={c.brand.email} type="email" value={v.contactEmail} onChange={(contactEmail) => draft.patch({ contactEmail })} status={validEmail(v.contactEmail) ? undefined : { type: 'error', message: c.brand.emailError }} />
            <LimitedInput limit={120} label={c.brand.operator} value={v.operatorName} onChange={(operatorName) => draft.patch({ operatorName })} />
          </div>
        </Panel>
      </SettingsSection>
      <SettingsSection id="brand-socials" title={c.brand.socials} description={c.brand.socialsText}>
        <Panel><SocialsField links={v.socials} onChange={(socials) => draft.patch({ socials })} /></Panel>
      </SettingsSection>
      <SettingsSection id="brand-texts" title={c.brand.texts} description={c.brand.textsText}>
        <Panel>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {(['tagline', 'footerNote'] as const).flatMap((field) =>
              SITE_LOCALES.map((l) => (
                <LimitedInput key={`${field}-${l}`} label={`${c.brand[field]} (${c.langs[l]})`} value={v.texts[l][field]} limit={field === 'tagline' ? 160 : 500}
                  onChange={(text) => draft.set((p) => ({ ...p, texts: { ...p.texts, [l]: { ...p.texts[l], [field]: text } } }))} />
              )),
            )}
          </div>
        </Panel>
      </SettingsSection>
      <SaveBar dirty={draft.dirty} busy={busy} canSave={canSave} onSave={() => void save()} onReset={draft.reset} />
    </PageSections>
  );
}
