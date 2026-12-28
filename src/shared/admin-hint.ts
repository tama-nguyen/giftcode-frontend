/**
 * A plain marker that this browser has an admin session, so the public pages can offer a way back to the
 * dashboard without asking the API on every visit. It carries nothing secret: the session cookie itself is
 * httpOnly and the admin pages still check it. It lives as long as a session (12 hours, SESSION_TTL_HOURS).
 */
export const ADMIN_HINT = 'ch_admin';
const MAX_AGE = 12 * 60 * 60;

export function markAdmin(signedIn: boolean) {
  if (typeof document === 'undefined') return;
  document.cookie = signedIn ? `${ADMIN_HINT}=1; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; Secure` : `${ADMIN_HINT}=; Path=/; Max-Age=0; SameSite=Lax; Secure`;
}

export const hasAdminHint = () => typeof document !== 'undefined' && document.cookie.split('; ').includes(`${ADMIN_HINT}=1`);
