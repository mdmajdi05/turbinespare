import type { MetadataRoute } from 'next';
import { sanitizeHttpBaseUrl } from '@/lib/security/sanitize';

/** Publishes crawler access rules and the canonical XML sitemap location. */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = sanitizeHttpBaseUrl(process.env.APP_URL, 'https://turbinespare.com');
  const allowedAiAgents = [
    'GPTBot',
    'ChatGPT-User',
    'OAI-SearchBot',
    'PerplexityBot',
    'Google-Extended',
    'ClaudeBot',
    'Applebot-Extended',
    'CCBot',
    'Bingbot',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
      ...allowedAiAgents.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: ['/api/'],
      })),
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
