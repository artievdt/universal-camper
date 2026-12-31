import { PageBanner } from '@/components/common/PageBanner';
import { SuggestTrekClient } from '@/components/treks/SuggestTrekClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Suggest Me a Trek | Personalized Route Recommender',
  description:
    'Match your travel season, available days, region preference, and trekking fitness to the right Universal Camper Himalayan expedition.',
  path: '/suggest-trek',
});

export default function SuggestTrekPage() {
  return (
    <>
      <PageBanner
        eyebrow="Interactive Trail Advisor"
        title="Suggest Me a Trek"
        subtitle="Select your travel window, experience level, and preferred duration—we'll match you with safe, certified Himalayan routes."
        image="/images/official/camp-meadow.png"
        imageAlt="Campsite tents pitched across sunlit Himalayan meadow"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Treks', href: '/treks' },
          { name: 'Suggest Me a Trek', href: '/suggest-trek' },
        ]}
      />

      <SuggestTrekClient />
    </>
  );
}
