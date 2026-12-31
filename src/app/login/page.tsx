import { Suspense } from 'react';
import { LoginClient } from '@/components/auth/LoginClient';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Trekker Login | Universal Camper',
  description:
    'Sign in to your Universal Camper account to sync your wishlist and Trek Bag, view bookings, and manage your profile.',
  path: '/login',
  noIndex: true,
});

export default function LoginPage() {
  return (
    <>
      <PageBanner
        eyebrow="Customer Account"
        title="Sign In to Manage Your Treks"
        subtitle="Access your synced wishlist, Trek Bag, saved traveller details, and booking history."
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
        <LoginClient initialMode="login" />
      </Suspense>
    </>
  );
}
