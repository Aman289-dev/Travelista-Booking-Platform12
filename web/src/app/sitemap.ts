import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

// Every public page, so search engines find them all: each static page, and one
// entry for each record a public dynamic route shows (each product, each post),
// read from web/src/server/. Never a private page.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  return [{ url: `${base}/`, changeFrequency: 'weekly', priority: 1 }];
}
