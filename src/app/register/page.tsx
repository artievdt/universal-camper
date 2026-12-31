import { Suspense } from 'react';
import { LoginClient } from '@/components/auth/LoginClient';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Register Trekker Account',
  description:
    'Create a Universal Camper trekker account using Email OTP, Mobile OTP, or Google to reserve Himalayan departures and track receipts.',
  path: '/register',
});

export default function RegisterPage() {
  return (
    <>
      <PageBanner
        eyebrow="New Trekker Registration"
        title="Register Your Universal Camper Account"
        subtitle="Set up your trekker profile before selecting batches, participant IDs, and Razorpay checkout."
        image="/images/generated/trek_hampta_valley_1796889134914.jpg"
        imageAlt="Trekkers walking across lush Himachal meadow in Hampta valley"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Register', href: '/register' },
        ]}
      />

      <Suspense
        fallback={
          <div className="mx-auto max-w-md px-4 py-14 text-center text-sm text-ink-muted">
            Loading registration portal...
          </div>
        }
      >
        <LoginClient defaultMode="register" />
      </Suspense>
    </>
  );
}
