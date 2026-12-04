import { pageMetadata } from '@/lib/seo';
import { SITE_DESCRIPTION } from '@/lib/site';
import TravelHome from '@/components/TravelHome';

export const metadata = pageMetadata({ description: SITE_DESCRIPTION, path: '/', image: '/assets/generated/hero-coast.webp' });

export default function HomePage() {
  return <TravelHome />;
}
