import { afterEach, describe, expect, it, vi } from 'vitest';
import { track } from './client';
import { gaCopyCode, gaRedeemClick, gaReportExpired, gaSearch } from './ga-events';

vi.mock('@/shared/api/public/actions', () => ({ sendEvent: () => undefined }));

describe('GA4 events', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends each event with its parameters', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    gaCopyCode('g', 'ABC');
    gaRedeemClick('g');
    gaReportExpired('g');
    gaSearch('blox');
    expect(gtag.mock.calls).toEqual([
      ['event', 'copy_code', { game_slug: 'g', code: 'ABC' }],
      ['event', 'redeem_click', { game_slug: 'g' }],
      ['event', 'report_expired', { game_slug: 'g' }],
      ['event', 'search', { search_term: 'blox' }],
    ]);
  });

  it('does not send a second copy of the events named above', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    track({ type: 'code_copy', gameSlug: 'g' });
    track({ type: 'redeem_click', gameSlug: 'g' });
    expect(gtag).not.toHaveBeenCalled();
    track({ type: 'share', gameSlug: 'g' });
    expect(gtag).toHaveBeenCalledTimes(1);
  });

  it('never throws without gtag or when it fails', () => {
    vi.stubGlobal('window', {});
    expect(() => gaSearch('x')).not.toThrow();
    vi.stubGlobal('window', { gtag: () => { throw new Error('blocked'); } });
    expect(() => gaSearch('x')).not.toThrow();
  });
});
