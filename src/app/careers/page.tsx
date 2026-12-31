import { PageBanner } from '@/components/common/PageBanner';
import { CareersListClient } from '@/components/careers/CareersListClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Careers with Universal Camper | Mountain Leaders & Operations',
  description:
    'Join Universal Camper as a certified Trek Leader, Local Guide, Wilderness First Aid responder, or Operations Coordinator across India and Nepal.',
  path: '/careers',
});

export default function CareersPage() {
  return (
    <>
      <PageBanner
        eyebrow="Careers"
        title="Build a Career in the Mountains"
        subtitle="We partner with trained mountaineers, wilderness medics, local mountain guides, and organized trip planners who prioritize safety and biodiversity conservation."
        image="/images/official/expedition-kedarkantha-group.jpg"
        imageAlt="Universal Camper field leadership team on trail"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'About', href: '/about' },
          { name: 'Careers', href: '/careers' },
        ]}
      />

      <CareersListClient />
    </>
  );
}
