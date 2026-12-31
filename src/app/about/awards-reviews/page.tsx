import { Award } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { getCompanyInfo } from '@/lib/repositories/company.repository';
import { buildPageMetadata } from '@/lib/seo';
import { GoogleReviewsSection } from '@/components/common/GoogleReviewsSection';

export const metadata = buildPageMetadata({
  title: 'Awards, Trusted Partners & Verified Trekker Reviews',
  description:
    'Trusted partners, expedition highlights across Everest and Garhwal, and verified customer testimonials on Universal Camper.',
  path: '/about/awards-reviews',
});

export default function AwardsReviewsPage() {
  const company = getCompanyInfo();

  return (
    <>
      <PageBanner
        eyebrow="Recognition & Reviews"
        title="Partners, Expedition Milestones & Verified Reviews"
        subtitle="See the international outdoor bodies we align with and hear directly from solo trekkers and group participants."
        image="/images/official/expedition-ebc-5364m.jpg"
        imageAlt="Universal Camper trekkers celebrating at Everest Base Camp"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'About', href: '/about' },
          { name: 'Awards & Reviews', href: '/about/awards-reviews' },
        ]}
      />

      <section className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-ink">
            <Award className="h-6 w-6 text-primary" />
            <span>Expedition Gallery Highlights</span>
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {company.expeditionHighlightsGallery.map((item) => (
              <div
                key={item.title}
                className="overflow-hidden rounded-lg border border-border bg-surface shadow-xs"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                </div>
                <p className="p-3 text-xs font-bold text-ink">{item.title}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <GoogleReviewsSection />
        </div>
      </section>
    </>
  );
}
