import type { Messages } from '@/lib/i18n';
import type { RewardCategory } from '@/shared/api/contracts/public';

export const categoryLabel = (c: RewardCategory, m: Messages) => m[`cat_${c}` as keyof Messages];
