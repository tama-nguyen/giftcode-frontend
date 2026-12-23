import type { Me } from '../contracts/admin';
import type { Schemas } from '../types';
import { setCsrf } from './client';
import { adminApi, unwrap } from './http';

/** Signs in: the API sets the session cookie and returns the CSRF token the writes must send. */
export async function login(body: Schemas['LoginRequest']): Promise<void> {
  const r = unwrap(await adminApi.POST('/api/v1/admin/auth/login', { body }));
  setCsrf(r.csrfToken);
}

/** The signed-in admin; also refreshes the CSRF token. */
export async function getMe(): Promise<Me> {
  const me = unwrap(await adminApi.GET('/api/v1/admin/auth/me'));
  setCsrf(me.csrfToken);
  return { id: me.id, email: me.email, role: me.role, csrfToken: me.csrfToken };
}

export async function logout(): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/auth/logout'));
}
