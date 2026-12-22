import HomeScreen from '@/components/home/HomeScreen';
import { pageMeta, pageText } from '@/lib/page-meta';
import { SITE_URL } from '@/lib/site';

export const metadata = pageMeta('/');

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'Live Elevated', url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
    {
      '@type': 'WebSite',
      name: 'Live Elevated',
      url: SITE_URL,
      description: pageText('/').description,
      publisher: { '@id': `${SITE_URL}/#org` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }} />
      <HomeScreen />
    </>
  );
}
