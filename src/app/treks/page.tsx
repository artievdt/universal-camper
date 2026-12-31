import { Suspense } from 'react';

import { PageBanner } from '@/components/common/PageBanner';
import { TrekCatalogClient } from '@/components/treks/TrekCatalogClient';

import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'All Himalayan Treks & Expeditions',
  description:
    'Filter and compare 18 guided Himalayan treks and Nepal expeditions by month, season, difficulty, region, and duration with transparent tariffs.',
  path: '/treks',
});

export default async function TreksPage() {
  return (
    <>
      <PageBanner
        eyebrow="Trek Catalog · India & Nepal"
        title="All Himalayan Treks & Expeditions"
        subtitle="Filter our complete collection by region, snow season, duration, or difficulty level—each backed by UTDB registration and certified mountaineering leaders."
        image="/images/generated/hero_himalayan_expedition_1796889133929.jpg"
        imageAlt="Alpine ridge trail across the Indian and Nepal Himalayas"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Treks', href: '/treks' },
        ]}
      />

      <Suspense fallback={null}>
        <TrekCatalogClient />
      </Suspense>
    </>
  );
}
