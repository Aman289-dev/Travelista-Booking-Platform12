import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

// Search engines may index the deployed site only. The preview is public too,
// and an indexed preview would compete with the real site. NODE_ENV is
// production only in a production build (npm run build).
export default function robots(): MetadataRoute.Robots {
  if (process.env.NODE_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
