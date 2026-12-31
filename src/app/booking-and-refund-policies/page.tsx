import Link from 'next/link';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Booking, Cancellation & Refund Policies | Universal Camper',
  description:
    'Transparent batch reservation, weather postponement, rescheduling, and cancellation refund rules at Universal Camper.',
  path: '/booking-and-refund-policies',
});

export default function BookingAndRefundPoliciesPage() {
  return (
    <>
      <PageBanner
        eyebrow="Transparent Tariff Policies"
        title="Booking, Cancellation & Refund Policies"
        subtitle="Clear terms covering participant cancellations, natural weather postponements, GST exclusions, and voucher credits."
        image="/images/official/camp-meadow.png"
        imageAlt="Basecamp tents on meadow"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Booking & Refund Policies', href: '/booking-and-refund-policies' },
        ]}
      />

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 text-sm leading-relaxed text-ink-muted sm:px-6 lg:px-8">
        <section>
          <h2 className="text-xl font-bold text-ink">1. Cancellation Notice Windows</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong className="text-ink">30+ days prior to departure:</strong> 85% refund (less
              non-refundable permit/flight deposits &amp; GST) or 100% trek credit voucher valid for
              12 months.
            </li>
            <li>
              <strong className="text-ink">15–29 days prior to departure:</strong> 50% refund or 75%
              date-reschedule credit voucher.
            </li>
            <li>
              <strong className="text-ink">Under 14 days prior to departure / No-show:</strong> No
              cash refund as base camp rations, permits, and staff allocations are locked.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">2. Severe Weather or Govt Restrictions</h2>
          <p className="mt-2">
            If heavy snowfall, landslides, or government orders close an approach road or forest
            park before departure, Universal Camper offers a priority transfer to the next feasible
            batch or an eligible refund (excluding 5% GST and non-recoverable park/flight fees).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">3. How to Request a Modification</h2>
          <p className="mt-2">
            Email your booking reference from your registered address to{' '}
            <a href="mailto:support@universalcamper.org" className="font-semibold text-primary">
              support@universalcamper.org
            </a>{' '}
            or call <span className="font-semibold text-ink">+91 8777208318</span>.
          </p>
        </section>

        <div className="pt-4">
          <Link
            href="/booking"
            className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            Return to Booking Checkout
          </Link>
        </div>
      </article>
    </>
  );
}
