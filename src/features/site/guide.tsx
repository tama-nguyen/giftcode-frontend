import { Fragment, type ReactNode } from 'react';

const bullets = (lines: string[], key: string) => <ul key={key} className="list-disc space-y-1.5 pl-5 marker:text-fg-subtle">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
const block = (lines: string[], key: string): ReactNode => (lines.length === 0 ? null : lines.every((l) => l.startsWith('- ')) ? bullets(lines, key) : <p key={key} className="whitespace-pre-line">{lines.join('\n')}</p>);

/**
 * Renders editor-written guide text without ever touching HTML: blank line = new block, "## " = heading, lines starting with "- " = list.
 * Everything is output as React text nodes, so content from the database cannot inject markup.
 */
export function Guide({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-3 text-base leading-relaxed text-fg-muted">
      {blocks.map((b, i) => {
        const [first = '', ...rest] = b.split('\n');
        if (!first.startsWith('## ')) return block(b.split('\n'), `b${i}`);
        return <Fragment key={i}><h3 className="pt-3 text-section font-semibold text-fg first:pt-0">{first.slice(3)}</h3>{block(rest, `r${i}`)}</Fragment>;
      })}
    </div>
  );
}

/** Redeem instructions: one step per line, whatever numbering the editor typed is replaced by ours. */
export function Steps({ text }: { text: string }) {
  const steps = text.split('\n').map((l) => l.replace(/^\s*(\d+[.)]|-)\s*/, '').trim()).filter(Boolean);
  return (
    <ol className="space-y-4">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3.5">
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-subtle font-mono text-small font-bold text-fg-brand">{i + 1}</span>
          <span className="min-w-0 break-words pt-0.5 text-base leading-relaxed">{s}</span>
        </li>
      ))}
    </ol>
  );
}
