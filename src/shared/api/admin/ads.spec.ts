import { describe, expect, it, vi } from 'vitest';
import { togglePartner } from './ads';

const patch = vi.fn(async () => ({ data: {}, response: new Response() }));
vi.mock('./http', () => ({ adminApi: { PATCH: (...args: unknown[]) => patch(...(args as [])) }, unwrap: (res: { data: unknown }) => res.data }));

describe('admin ads', () => {
  it('switches a sponsored listing on its own route', async () => {
    await togglePartner('sponsored', '5', true);
    expect(patch).toHaveBeenCalledWith('/api/v1/admin/sponsored-listings/{item_id}', { params: { path: { item_id: '5' } }, body: { enabled: true } });
  });
});
