import { Suspense } from 'react';
import { LoginClient } from '@/components/auth/LoginClient';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Trekker Login',
  description:
    'Sign in to your Universal Camper account using Email OTP, Mobile OTP, or Google to manage upcoming bookings and profile details.',
  path: '/login',
});

export default function LoginPage() {
  return (
    <>
      <PageBanner
        eyebrow="Customer Account"
        title="Sign In to Manage Your Treks"
        subtitle="Access upcoming batches, emergency contact records, GST booking receipts, and fast re-booking."
        image="/images/generated/trek_kedarkantha_snow_1796889134491.jpg"
        imageAlt="Trekkers arriving at Kedarkantha Himalayan winter ridge"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Login', href: '/login' },
        ]}
      />

      <Suspense
        fallback={
          <div className="mx-auto max-w-md px-4 py-14 text-center text-sm text-ink-muted">
            Loading customer sign-in...
          </div>
        }
      >
        <LoginClient />
      </Suspense>
    </>
  );
}
