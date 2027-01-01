import type { RedeemImage } from '@/shared/api/contracts/public';

export interface RedeemStep { text: string; image: RedeemImage | null }

/** One step per non-empty line; a picture belongs to the step with its number (from 1). */
export function redeemSteps(instructions: string, images: readonly RedeemImage[] = []): RedeemStep[] {
  return instructions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((text, i) => ({ text, image: images.find((x) => x.step === i + 1) ?? null }));
}
