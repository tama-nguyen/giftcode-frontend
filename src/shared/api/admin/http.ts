'use client';

import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from '../generated/schema';
import { ApiError, getCsrf } from './client';

const PREFIX = '/api/v1/admin';
const WRITES = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** Same-origin path the browser calls: Next rewrites /admin-api/* to the API's /api/v1/admin/*, so the session cookie never crosses origins. */
export function toBrowserPath(url: string): string {
  const u = new URL(url, 'http://local');
  const path = u.pathname.startsWith(PREFIX) ? `/admin-api${u.pathname.slice(PREFIX.length)}` : u.pathname;
  return `${path}${u.search}`;
}

const middleware: Middleware = {
  async onRequest({ request }) {
    const headers = new Headers(request.headers);
    if (WRITES.has(request.method)) headers.set('x-csrf-token', getCsrf());
    // the body is read first: a stream body needs HTTP/2, and Chrome refuses it on a plain HTTP server
    const body = request.body ? await request.arrayBuffer() : undefined;
    return new Request(new URL(toBrowserPath(request.url), window.location.origin), { method: request.method, headers, body, credentials: 'same-origin' });
  },
  onResponse({ response }) {
    // the session ended while the page was open
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load on purpose: no cached admin state may survive
    if (response.status === 401 && window.location.pathname !== '/admin/login') window.location.href = '/admin/login';
    return response;
  },
};

/** Typed admin client: paths and bodies come from the generated contract. */
export const adminApi = createClient<paths>({ baseUrl: '' });
adminApi.use(middleware);

/** Returns the data of a call, or throws ApiError(status, body) so `errorText` can explain it. */
export function unwrap<T>(res: { data?: T; error?: unknown; response: Response }): T {
  if (res.error !== undefined || !res.response.ok) throw new ApiError(res.response.status, res.error ?? null);
  return res.data as T;
}

/** Multipart upload to an admin path (media). The browser sets the boundary. */
export async function adminUploadTo<T>(path: `/api/v1/admin/${string}`, form: FormData): Promise<T> {
  const res = await fetch(toBrowserPath(path), { method: 'POST', credentials: 'same-origin', headers: { 'x-csrf-token': getCsrf() }, body: form });
  const text = await res.text();
  const data: unknown = text ? JSON.parse(text) : null;
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}
