import { afterEach, describe, expect, it, vi } from 'vitest';
import { redeemClick } from './redeem-click';

const sendEvent = vi.fn();
vi.mock('@/shared/api/public/actions', () => ({ sendEvent: (e: unknown) => sendEvent(e) }));

describe('redeemClick', () => {
  afterEach(() => { vi.unstubAllGlobals(); sendEvent.mockClear(); });

  it('records one redeem_click and fires the conversion when a target is set', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag, redeemConversion: 'AW-1/x' });
    redeemClick({ gameSlug: 'g', locale: 'vi' });
    expect(sendEvent).toHaveBeenCalledTimes(1);
    expect(sendEvent).toHaveBeenCalledWith({ type: 'redeem_click', gameSlug: 'g', giftcodeId: undefined, locale: 'vi' });
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', { send_to: 'AW-1/x' });
  });

  it('sends no conversion without a target', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    redeemClick({ gameSlug: 'g' });
    expect(gtag).not.toHaveBeenCalledWith('event', 'conversion', expect.anything());
  });
});
