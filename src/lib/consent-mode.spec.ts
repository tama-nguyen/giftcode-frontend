import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONSENT_REGIONS, consentInitScript, updateConsent } from './consent-mode';

const ids = { gaId: 'G-1', adsId: 'AW-1', adsLabel: 'x', gtmId: 'GTM-1' };

/** Runs the init script as a browser would, with the choice the boot script left on <html>. */
function run(consent?: string) {
  const window: { dataLayer?: ArrayLike<unknown>[]; adsbygoogle?: { requestNonPersonalizedAds?: number }; redeemConversion?: string } = {};
  const document = { documentElement: { dataset: { consent } } };
  // in a browser `window.gtag` and `dataLayer` are also globals
  new Function('window', 'document', `with(new Proxy(window,{has:(t,k)=>k in t})){${consentInitScript(ids)}}`)(window, document);
  const calls = window.dataLayer!.map((a) => (a.length === undefined ? ['gtm'] : Array.from(a)));
  return { window, calls, names: calls.map((c) => (c[0] === 'consent' ? `${c[1] as string}:${(c[2] as { ad_storage: string }).ad_storage}` : (c[0] as string))) };
}

describe('consentInitScript', () => {
  it('denies in the EEA, GB and CH, then grants elsewhere, before any config', () => {
    const { calls, names, window } = run();
    expect(names).toEqual(['default:denied', 'default:granted', 'js', 'config', 'config', 'gtm']);
    expect(calls[0]![2]).toMatchObject({ analytics_storage: 'denied', region: CONSENT_REGIONS, wait_for_update: 500 });
    expect(calls[1]![2]).not.toHaveProperty('region');
    expect(window.redeemConversion).toBe('AW-1/x');
  });

  it('lists the 30 EEA countries, GB and CH once each', () => {
    expect(new Set(CONSENT_REGIONS).size).toBe(32);
    expect(CONSENT_REGIONS).toEqual(expect.arrayContaining(['GR', 'IS', 'LI', 'NO', 'GB', 'CH']));
    expect(CONSENT_REGIONS).not.toContain('VN');
  });

  it('applies a stored choice before the tags are configured', () => {
    expect(run('granted').names.slice(0, 4)).toEqual(['default:denied', 'default:granted', 'update:granted', 'js']);
    const denied = run('denied');
    expect(denied.names.slice(0, 4)).toEqual(['default:denied', 'default:granted', 'update:denied', 'js']);
    expect(denied.window.adsbygoogle?.requestNonPersonalizedAds).toBe(1);
  });
});

describe('updateConsent', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends every signal with the choice', () => {
    const gtag = vi.fn();
    const window = { gtag, adsbygoogle: undefined as undefined | { requestNonPersonalizedAds?: number } };
    vi.stubGlobal('window', window);
    updateConsent('denied');
    expect(gtag).toHaveBeenCalledWith('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    expect(window.adsbygoogle?.requestNonPersonalizedAds).toBe(1);
    updateConsent('granted');
    expect(window.adsbygoogle?.requestNonPersonalizedAds).toBe(0);
  });

  it('does not throw without gtag', () => {
    vi.stubGlobal('window', {});
    expect(() => updateConsent('granted')).not.toThrow();
  });
});
