import { describe, expect, it } from 'vitest';
import { redeemSteps } from './redeem-steps';

const image = (step: number) => ({ step, url: `/media/${step}.png`, width: 800, height: 450, alt: 'x' });

describe('redeemSteps', () => {
  it('makes one trimmed step per line and drops the empty ones', () => {
    expect(redeemSteps('  Open the menu\r\n\n   \nEnter the code \n').map((s) => s.text)).toEqual(['Open the menu', 'Enter the code']);
  });

  it('has no step for a game without instructions', () => {
    expect(redeemSteps('')).toEqual([]);
    expect(redeemSteps(' \n ')).toEqual([]);
  });

  it('gives each picture to its step, counting only real lines', () => {
    const steps = redeemSteps('one\n\ntwo', [image(2), image(9)]);
    expect(steps.map((s) => s.image?.step ?? null)).toEqual([null, 2]);
  });
});
