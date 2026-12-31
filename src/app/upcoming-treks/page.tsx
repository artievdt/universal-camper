import { PageBanner } from '@/components/common/PageBanner';
import { UpcomingBatchesClient } from '@/components/treks/UpcomingBatchesClient';
import { buildPageMetadata } from '@/lib/seo';
import { fetchUpcomingBatchesFromTreks } from '@/lib/services/trek.service';

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: 'Upcoming Fixed Departure Treks | Universal Camper',
  description:
    'Check upcoming scheduled Himalayan trek departures, available seats, dates, and pricing across Uttarakhand, Himachal, Kashmir, and Nepal.',
  path: '/upcoming-treks',
});

export default async function UpcomingTreksPage() {
  const batches = await fetchUpcomingBatchesFromTreks();

  return (
    <>
      <PageBanner
        eyebrow="Live Departure Calendar"
        title="Upcoming Treks & Batches"
        subtitle="Filter confirmed Himalayan departure windows by month and region, or request custom dates for your group."
        image="/images/generated/trek_kedarkantha_snow_1796889134491.jpg"
        imageAlt="Upcoming Himalayan trekking batches"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Upcoming Treks', href: '/upcoming-treks' },
        ]}
      />
      <UpcomingBatchesClient initialBatches={batches} />
    </>
  );
}
