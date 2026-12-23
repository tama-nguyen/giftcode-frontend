import { describe, expect, it } from 'vitest';
import { parseInline, parseRichText, safeHref } from './parse';

describe('parseRichText', () => {
  it('reads headings, paragraphs and lists', () => {
    expect(parseRichText('## Title\nOne\nTwo\n\nThree\n- a\n- b')).toEqual([
      { type: 'heading', content: ['Title'] },
      { type: 'paragraph', lines: [['One'], ['Two']] },
      { type: 'paragraph', lines: [['Three']] },
      { type: 'list', items: [['a'], ['b']] },
    ]);
  });

  it('keeps HTML as text and ignores empty input', () => {
    expect(parseRichText('<script>alert(1)</script>')).toEqual([{ type: 'paragraph', lines: [['<script>alert(1)</script>']] }]);
    expect(parseRichText(' \n\n ')).toEqual([]);
  });
});

describe('links', () => {
  it('reads a link inside a sentence', () => {
    expect(parseInline('See [Contact](/contact) now')).toEqual(['See ', { text: 'Contact', href: '/contact' }, ' now']);
  });

  it('keeps only the words of an address that is not allowed', () => {
    expect(parseInline('[x](javascript:alert)')).toEqual(['x']);
    for (const bad of ['javascript:alert(1)', '//evil.example', '/\\evil.example', 'http://a.co', 'data:text/html,x']) expect(safeHref(bad), bad).toBe(false);
    for (const good of ['/', '/contact', 'https://a.co/x', 'mailto:a@b.co']) expect(safeHref(good), good).toBe(true);
  });
});
