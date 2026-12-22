import { Fragment, type ReactNode } from 'react';
import { Heading } from '@astryxdesign/core/Heading';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';

const block = (lines: string[], key: string): ReactNode => {
  if (lines.length === 0) return null;
  if (lines.every((l) => l.startsWith('- '))) {
    return <List key={key} listStyle="disc" density="compact">{lines.map((l, j) => <ListItem key={j} label={<Text color="secondary">{l.slice(2)}</Text>} />)}</List>;
  }
  return <Text key={key} as="p" display="block" color="secondary" className="whitespace-pre-line">{lines.join('\n')}</Text>;
};

/**
 * Renders editor-written guide text without ever touching HTML: blank line = new block, "## " = heading, lines starting with "- " = list.
 * Everything is output as React text nodes, so content from the database cannot inject markup.
 */
export function Guide({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <VStack gap={3} className="max-w-prose">
      {blocks.map((b, i) => {
        const [first = '', ...rest] = b.split('\n');
        if (!first.startsWith('## ')) return block(b.split('\n'), `b${i}`);
        return <Fragment key={i}><Heading level={3}>{first.slice(3)}</Heading>{block(rest, `r${i}`)}</Fragment>;
      })}
    </VStack>
  );
}

/** Redeem instructions: one step per line, whatever numbering the editor typed is replaced by ours. */
export function Steps({ text }: { text: string }) {
  const steps = text.split('\n').map((l) => l.replace(/^\s*(\d+[.)]|-)\s*/, '').trim()).filter(Boolean);
  return (
    <List listStyle="decimal" density="compact">
      {steps.map((s, i) => <ListItem key={i} label={<Text wordBreak="break-word">{s}</Text>} />)}
    </List>
  );
}
