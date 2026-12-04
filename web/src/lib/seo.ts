import type { Metadata } from 'next';
import { SITE_NAME } from './site';

export interface PageSeo {
  /** The page's own title; the site's name follows it. Leave it out on the home page. */
  title?: string;
  /** One or two sentences about this page alone, as a search result shows them. */
  description: string;
  /** The page's canonical path: '/', '/blog/first-post'. */
  path: string;
  /** Its link-preview image: '/assets/generated/og-home.webp'. */
  image?: string;
  /** For pages search engines must not list: account, dashboard, checkout, admin. */
  noindex?: boolean;
}

/**
 * Every page's metadata: `export const metadata = pageMetadata({...})`, or the
 * return value of `generateMetadata` when the title comes from data. It sets
 * the canonical URL and the link preview (Open Graph, Twitter) together, so
 * they never disagree.
 */
export function pageMetadata({ title, description, path, image, noindex }: PageSeo): Metadata {
  const shown = title ?? SITE_NAME;
  const images = image ? [image] : undefined;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: shown,
      description,
      url: path,
      images,
    },
    twitter: { card: 'summary_large_image', title: shown, description, images },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
