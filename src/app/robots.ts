import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/admin-api', '/v1', '/api'] },
      // Advisory only: real enforcement is rate limiting and bot rules at the edge (docs/security).
      { userAgent: ['GPTBot', 'CCBot', 'Bytespider', 'PerplexityBot', 'Amazonbot', 'ClaudeBot'], disallow: '/' },
    ],
    sitemap: `${env.siteUrl}/sitemap.xml`,
  };
}
