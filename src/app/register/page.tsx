import { Suspense } from 'react';
import { LoginClient } from '@/components/auth/LoginClient';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Register Trekker Account | Universal Camper',
  description:
    'Create a Universal Camper trekker account to sync your wishlist and Trek Bag, save traveller profiles, and manage Himalayan bookings.',
  path: '/register',
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <>
      <PageBanner
        eyebrow="New Trekker Registration"
        title="Register Your Universal Camper Account"
        subtitle="Create your profile to sync saved treks, manage your Trek Bag, and book upcoming departures."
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
        <LoginClient initialMode="register" />
      </Suspense>
    </>
  );
}
