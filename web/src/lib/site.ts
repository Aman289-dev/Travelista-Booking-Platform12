// What the site is called and what it is about: every page's default title and
// description, and what search results and link previews show. Set both for
// this app before anything else.
export const SITE_NAME = 'TRAVELISTA';
export const SITE_DESCRIPTION = 'Discover beautiful places, memorable stays, and your next great escape with TRAVELISTA.';

// The site's public address, the base of canonical URLs, the sitemap and Open
// Graph links: SITE_URL where the app is deployed, the preview's own address
// here. The fallback is fixed rather than built from PORT, which pages
// rendered at build time do not have.
export function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.ICOD_PREVIEW_HOST) return `https://${process.env.ICOD_PREVIEW_HOST}`;
  return 'http://localhost:3000';
}
