import type { components } from './generated/schema';

/** Response and request bodies of the FastAPI contract (generated from ../backend/openapi.json). */
export type Schemas = components['schemas'];

/** One page of a list endpoint: `{items, page, pageSize, total}`. */
export interface Page<T> { items: T[]; page: number; pageSize: number; total: number }

export const CODE_STATUSES = ['pending', 'announced', 'active', 'unknown', 'expired', 'invalid', 'rejected'] as const;
export type CodeStatus = (typeof CODE_STATUSES)[number];
export const PUBLIC_STATUSES = ['announced', 'active', 'unknown', 'expired'] as const;
