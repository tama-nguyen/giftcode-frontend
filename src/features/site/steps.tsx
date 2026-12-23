import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';

/** A numbered list: one step per line, whatever numbering the editor typed is replaced by ours. */
export function Steps({ text }: { text: string }) {
  const steps = text.split('\n').map((l) => l.replace(/^\s*(\d+[.)]|-)\s*/, '').trim()).filter(Boolean);
  return (
    <List listStyle="decimal" density="compact">
      {steps.map((s, i) => <ListItem key={i} label={<Text wordBreak="break-word">{s}</Text>} />)}
    </List>
  );
}
