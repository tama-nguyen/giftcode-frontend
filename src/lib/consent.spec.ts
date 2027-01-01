import { afterEach, describe, expect, it, vi } from 'vitest';
import { setConsent } from './consent';

describe('setConsent', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('stores the choice and tells Google, without reloading', () => {
    const gtag = vi.fn();
    const reload = vi.fn();
    const store = new Map<string, string>();
    const dataset: { consent?: string } = { consent: 'granted' };
    vi.stubGlobal('window', { gtag, dispatchEvent: () => true, location: { reload } });
    vi.stubGlobal('document', { documentElement: { dataset } });
    vi.stubGlobal('localStorage', { setItem: (k: string, v: string) => store.set(k, v) });
    setConsent('denied');
    expect(dataset.consent).toBe('denied');
    expect(store.get('consent')).toContain('"choice":"denied"');
    expect(gtag).toHaveBeenCalledWith('consent', 'update', expect.objectContaining({ ad_storage: 'denied', analytics_storage: 'denied' }));
    expect(reload).not.toHaveBeenCalled();
  });
});
