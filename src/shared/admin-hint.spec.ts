import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasAdminHint, markAdmin } from './admin-hint';

/** A cookie jar behaving like document.cookie: writes one cookie, reads "a=1; b=2", Max-Age=0 removes. */
function fakeDocument() {
  const jar = new Map<string, string>();
  return {
    get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join('; '); },
    set cookie(line: string) {
      const [pair = '', ...attrs] = line.split('; ');
      const [name = '', value = ''] = pair.split('=');
      if (attrs.includes('Max-Age=0')) jar.delete(name); else jar.set(name, value);
    },
  };
}

describe('admin hint', () => {
  beforeEach(() => { vi.stubGlobal('document', fakeDocument()); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is set at sign-in and cleared at sign-out', () => {
    expect(hasAdminHint()).toBe(false);
    markAdmin(true);
    expect(hasAdminHint()).toBe(true);
    expect(document.cookie).toBe('ch_admin=1');
    markAdmin(false);
    expect(hasAdminHint()).toBe(false);
  });

  it('is never set on the server', () => {
    vi.unstubAllGlobals();
    expect(() => markAdmin(true)).not.toThrow();
    expect(hasAdminHint()).toBe(false);
  });
});
