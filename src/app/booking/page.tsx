import { Suspense } from 'react';
import { BookingClient } from '@/components/booking/BookingClient';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Checkout & Booking | Universal Camper',
  description:
    'Complete your Himalayan trek reservation, enter traveller details, add optional pickup or offloading, and confirm your booking.',
  path: '/booking',
  noIndex: true,
});

export default function BookingPage() {
  return (
    <>
      <PageBanner
        eyebrow="Secure Checkout"
        title="Complete Your Trek Booking"
        subtitle="Review your selected departures, enter traveller details, and reserve your spot on the trail."
        image="/images/generated/hero_himalayan_expedition_1796889133929.jpg"
        imageAlt="Universal Camper trek booking checkout"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Trek Bag', href: '/cart' },
          { name: 'Booking', href: '/booking' },
        ]}
      />
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-ink-muted">Loading checkout...</div>}>
        <BookingClient />
      </Suspense>
    </>
  );
}
