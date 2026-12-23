import type { NextConfig } from 'next';

const api = process.env.API_URL ?? 'http://localhost:4020';

/**
 * CSP: nonces would force every page to render dynamically and lose ISR, so scripts allow 'unsafe-inline' (Next inline bootstrap + JSON-LD).
 * Google hosts are added only when the matching id is configured, and never on /admin.
 *
 * GA4 hosts: https://developers.google.com/tag-platform/security/guides/csp
 * AdSense: Google does not support a host allow-list ("the domains we use change over time") and documents a policy built on
 * a nonce with `'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:` (https://support.google.com/adsense/answer/16283098).
 * Without a nonce the closest working policy is any https script, so that is what turning on AdSense costs. object-src,
 * base-uri, form-action and frame-ancestors stay locked.
 */
function csp({ ga, ads }: { ga: boolean; ads: boolean }) {
  const list = (...parts: (string | false)[]) => parts.filter(Boolean).join(' ');
  return [
    "default-src 'self'",
    list("script-src 'self' 'unsafe-inline'", ads ? "'unsafe-eval' https:" : ga && 'https://www.googletagmanager.com'),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    list("connect-src 'self'", ads ? 'https:' : ga && 'https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com'),
    list('frame-src', ads ? 'https:' : "'none'"),
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; ');
}

const securityHeaders = (policy: string) => [
  { key: 'Content-Security-Policy', value: policy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

/**
 * The container image sets NEXT_OUTPUT=standalone and runs `node server.js`. Left unset locally,
 * because `next start` cannot serve a standalone build.
 */
const output = process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined;

const config: NextConfig = {
  output,
  poweredByHeader: false,
  async headers() {
    const site = csp({ ga: Boolean(process.env.NEXT_PUBLIC_GA_ID), ads: Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT) });
    // the later match wins for the same header, so /admin always ends up with the strict policy
    return [
      { source: '/:path*', headers: securityHeaders(site) },
      { source: '/admin/:path*', headers: securityHeaders(csp({ ga: false, ads: false })) },
    ];
  },
  // Admin API is same-origin from the browser's point of view so the httpOnly session cookie never crosses origins.
  async rewrites() {
    return [
      { source: '/admin-api/:path*', destination: `${api}/api/v1/admin/:path*` },
      // only the three public write endpoints are exposed; /v1/public/* stays server-to-server
      { source: '/v1/feedback', destination: `${api}/api/v1/public/feedback` },
      { source: '/v1/submissions', destination: `${api}/api/v1/public/submissions` },
      // locally stored cover images (only used when R2 is not configured)
      { source: '/media/:month/:file', destination: `${api}/media/:month/:file` },
      { source: '/v1/events', destination: `${api}/api/v1/public/events` },
    ];
  },
};
export default config;
