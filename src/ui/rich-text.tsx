import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Fragment } from 'react';
import { parseRichText, type Inline, type RichBlock } from '@/shared/rich-text/parse';
import { siteHref } from '@/shared/rich-text/site-href';

/** Page text written in the light markup of shared/rich-text/parse.ts. It builds elements itself, so typed HTML stays text. */
export function RichText({ text, locale }: { text: string; locale: string }) {
  return <VStack gap={3} hAlign="stretch">{parseRichText(text).map((b, i) => <Block key={i} block={b} locale={locale} isFirst={i === 0} />)}</VStack>;
}

function Block({ block, locale, isFirst }: { block: RichBlock; locale: string; isFirst: boolean }) {
  if (block.type === 'heading') return <span className={isFirst ? 'block' : 'block pt-5'}><Heading level={3} accessibilityLevel={2}><Words parts={block.content} locale={locale} /></Heading></span>;
  if (block.type === 'list') {
    return (
      <ul className="list-disc space-y-1.5 pl-5">
        {block.items.map((item, i) => <li key={i}><Text color="secondary"><Words parts={item} locale={locale} /></Text></li>)}
      </ul>
    );
  }
  return (
    <Text as="p" display="block" color="secondary" wordBreak="break-word">
      {block.lines.map((line, i) => <Fragment key={i}>{i > 0 && <br />}<Words parts={line} locale={locale} /></Fragment>)}
    </Text>
  );
}

function Words({ parts, locale }: { parts: Inline[]; locale: string }) {
  return parts.map((p, i) => {
    if (typeof p === 'string') return <Fragment key={i}>{p}</Fragment>;
    const { href, external } = siteHref(p.href, locale);
    return <Link key={i} href={href} isExternalLink={external}>{p.text}</Link>;
  });
}
