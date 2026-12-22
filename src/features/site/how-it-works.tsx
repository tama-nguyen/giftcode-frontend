import { Check, Copy, Gift, ThumbsUp } from '@/ui/icons/lucide';
import type { ReactNode } from 'react';
import type { Messages } from '@/lib/i18n';
import { Section } from './section';

const Mock = ({ children }: { children: ReactNode }) => <div className="flex w-full max-w-60 items-center gap-3 rounded-control border border-border bg-surface p-3 text-left shadow-raised">{children}</div>;

/** Three pastel cards, each with a small drawing made of the site's own parts. The drawings are decoration and hold no real code. */
export function HowItWorks({ m }: { m: Messages }) {
  const bar = 'block h-2 rounded-full bg-border-strong';
  const steps = [
    { title: m.how1Title, body: m.how1Body, tint: 'bg-tint-sky', art: <Mock><span className="flex-1 rounded-lg border border-dashed border-brand bg-brand-subtle px-3 py-2.5"><span className="block h-2 w-20 rounded-full bg-brand/40" /></span><span className="grid size-9 place-items-center rounded-lg bg-fg text-canvas"><Copy className="size-4" /></span></Mock> },
    { title: m.how2Title, body: m.how2Body, tint: 'bg-tint-amber', art: <Mock><span className="grid size-10 place-items-center rounded-lg bg-tint-amber"><Gift className="size-5" /></span><span className="flex-1 space-y-2"><span className={`${bar} w-24`} /><span className={`${bar} w-16`} /></span><Check className="size-5 text-success" /></Mock> },
    { title: m.how3Title, body: m.how3Body, tint: 'bg-tint-mint', art: <Mock><span className="grid size-10 place-items-center rounded-full bg-success-subtle text-success"><ThumbsUp className="size-5" /></span><span className="text-body font-bold">{m.worked}</span></Mock> },
  ];
  return (
    <Section id="how" tone="tint" eyebrow={m.howEyebrow} title={m.howTitle}>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="overflow-hidden rounded-card border border-border bg-surface">
            <div aria-hidden className={`grid h-36 place-items-center px-6 ${s.tint}`}>{s.art}</div>
            <div className="p-5">
              <h3 className="text-base font-semibold"><span className="mr-2 font-mono text-body text-fg-brand">{i + 1}</span>{s.title}</h3>
              <p className="mt-1.5 text-body leading-relaxed text-fg-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
