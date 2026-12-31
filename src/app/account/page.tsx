import { AccountClient } from '@/components/account/AccountClient';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'My Trekker Account',
  description:
    'Inspect booked Himalayan departures, emergency contacts, payment receipts, and re-book upcoming trails with Universal Camper.',
  path: '/account',
});

export default function AccountPage() {
  return (
    <>
      <PageBanner
        eyebrow="Trekker Dashboard"
        title="My Account & Bookings"
        subtitle="Manage participant emergency details, review GST receipts, and reserve your next mountain batch."
        image="/images/official/camp-meadow.png"
        imageAlt="Himalayan base camp"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'My Account', href: '/account' },
        ]}
      />
      <AccountClient />
    </>
  );
}
