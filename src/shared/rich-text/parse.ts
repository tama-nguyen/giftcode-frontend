/**
 * The light markup the owner writes page texts in: a blank line ends a paragraph, "## " starts a heading,
 * "- " a list item, [text](address) a link. Everything else, HTML included, is plain text.
 */
export type Inline = string | { text: string; href: string };
export type RichBlock =
  | { type: 'heading'; content: Inline[] }
  | { type: 'paragraph'; lines: Inline[][] }
  | { type: 'list'; items: Inline[][] };

const LINK = /\[([^\]\n]+)\]\(([^()\s]+)\)/g;

/** https, mail, or a page of this site. "//host" and "/\host" leave the site, so they are not links. */
export const safeHref = (href: string) => /^(https:\/\/[^\s\\]+|mailto:[^\s\\]+@[^\s\\]+|\/([^/\s\\][^\s\\]*)?)$/i.test(href);

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let from = 0;
  for (const found of text.matchAll(LINK)) {
    if (found.index > from) parts.push(text.slice(from, found.index));
    // an address that is not allowed leaves only its words
    parts.push(safeHref(found[2]!) ? { text: found[1]!, href: found[2]! } : found[1]!);
    from = found.index + found[0].length;
  }
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}

export function parseRichText(text: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  let open: RichBlock | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^##\s+(.+)$/.exec(line);
    const item = /^[-*]\s+(.+)$/.exec(line);
    if (!line) open = null;
    else if (heading) {
      blocks.push({ type: 'heading', content: parseInline(heading[1]!) });
      open = null;
    } else if (item) {
      if (open?.type !== 'list') blocks.push((open = { type: 'list', items: [] }));
      open.items.push(parseInline(item[1]!));
    } else {
      if (open?.type !== 'paragraph') blocks.push((open = { type: 'paragraph', lines: [] }));
      open.lines.push(parseInline(line));
    }
  }
  return blocks;
}
