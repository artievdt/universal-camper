import Script from 'next/script';
import { Suspense } from 'react';

import { BookingClient } from '@/components/booking/BookingClient';
import { PageBanner } from '@/components/common/PageBanner';
import { getAllTreks } from '@/lib/repositories/trek.repository';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Book Your Trek | Razorpay Online Reservation',
  description:
    'Reserve an upcoming Universal Camper Himalayan departure with transparent GST pricing and secure Razorpay payment verification.',
  path: '/booking',
});

export default async function BookingPage() {
  const initialTreks = await getAllTreks();

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <PageBanner
        eyebrow="Online Trek Reservation"
        title="Book Your Himalayan Departure"
        subtitle="Select your departure batch, confirm participant & emergency details, and complete secure payment via Razorpay."
        image="/images/official/expedition-ebc-5364m.jpg"
        imageAlt="Universal Camper trekkers at Everest Base Camp"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Book Now', href: '/booking' },
        ]}
      />

      <Suspense fallback={null}>
        <BookingClient initialTreks={initialTreks} />
      </Suspense>
    </>
  );
}
