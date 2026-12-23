'use client';

import { TextArea } from '@astryxdesign/core/TextArea';
import type { SpotlightTexts } from '@/shared/api/admin/site';
import { useSiteCopy } from './copy';
import { LimitedInput } from './limited-input';

/** The slide's words in one language, with the API's limits counted as they are typed. */
export function SlideTextFields({ texts, onChange }: { texts: SpotlightTexts; onChange: (part: Partial<SpotlightTexts>) => void }) {
  const c = useSiteCopy();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <LimitedInput limit={60} label={c.dialog.kicker} value={texts.kicker} onChange={(kicker) => onChange({ kicker })} />
      <LimitedInput limit={30} label={c.dialog.cta} placeholder={c.dialog.defaultCta} value={texts.ctaLabel} onChange={(ctaLabel) => onChange({ ctaLabel })} />
      <div className="sm:col-span-2"><LimitedInput limit={80} label={c.dialog.heading} value={texts.title} onChange={(title) => onChange({ title })} /></div>
      <div className="sm:col-span-2"><TextArea label={c.dialog.desc} rows={2} value={texts.description} onChange={(description) => onChange({ description })} maxLength={300} htmlMaxLength={300} /></div>
    </div>
  );
}
