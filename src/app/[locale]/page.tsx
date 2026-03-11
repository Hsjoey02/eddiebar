import { getSiteSettings } from '@/lib/settings';
import { HomeClientContent } from './HomeClientContent';

export default async function HomePage() {
  const siteConfig = await getSiteSettings();

  return <HomeClientContent siteConfig={siteConfig} />;
}
