import type { MetadataRoute } from 'next';
import { ROBOTS_ONLY_AGENTS, SCRAPER_AGENTS } from '@/lib/bot-guard';
import { env } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/admin-api', '/v1', '/api'] },
      // Advisory only: enforcement is src/lib/bot-guard.ts and bot rules at the edge (docs/plans/13-security-hardening.md).
      { userAgent: [...SCRAPER_AGENTS, ...ROBOTS_ONLY_AGENTS], disallow: '/' },
    ],
    sitemap: `${env.siteUrl}/sitemap.xml`,
  };
}
