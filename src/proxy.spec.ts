import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from './proxy';

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
const visit = (path: string) => proxy(new NextRequest(`https://codehunt.online${path}`, { headers: { 'user-agent': CHROME } }));

describe('proxy', () => {
  it('never sends the sitemap, share images or feeds to a language', () => {
    for (const path of ['/sitemap.xml', '/og.png', '/og/game/vi/x', '/vi/latest/feed.xml']) {
      expect(visit(path).headers.get('location')).toBeNull();
    }
  });

  it('sends a page without a language to one', () => {
    expect(visit('/games').headers.get('location')).toMatch(/\/(vi|en)\/games$/);
  });
});
