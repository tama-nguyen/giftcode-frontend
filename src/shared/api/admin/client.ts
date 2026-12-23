'use client';

let csrf = '';
export const setCsrf = (t: string) => { csrf = t; try { sessionStorage.setItem('csrf', t); } catch { /* ignore */ } };
export const getCsrf = () => { if (!csrf) { try { csrf = sessionStorage.getItem('csrf') ?? ''; } catch { /* ignore */ } } return csrf; };

export class ApiError extends Error { constructor(public status: number, public body: unknown) { super(`HTTP ${status}`); } }

async function read<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: unknown = null;
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }
  if (!res.ok) {
    // the session ended while the page was open
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load on purpose: the session ended, so no cached admin state may survive
    if (res.status === 401 && window.location.pathname !== '/admin/login') window.location.href = '/admin/login';
    throw new ApiError(res.status, data);
  }
  return data as T;
}

/** @deprecated use `adminApi` from ./http. Same-origin call to the admin API (Next rewrites /admin-api to /api/v1/admin). Session is an httpOnly cookie; writes carry the CSRF token. */
export async function admin<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const method = init.method ?? 'GET';
  const res = await fetch(`/admin-api${path}`, {
    method, credentials: 'same-origin',
    headers: { ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}), ...(method !== 'GET' ? { 'x-csrf-token': getCsrf() } : {}) },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  return read<T>(res);
}

/** Multipart upload (cover images). The browser sets the multipart boundary, so no content-type header is passed. */
export async function adminUpload<T = unknown>(path: string, form: FormData): Promise<T> {
  return read<T>(await fetch(`/admin-api${path}`, { method: 'POST', credentials: 'same-origin', headers: { 'x-csrf-token': getCsrf() }, body: form }));
}
