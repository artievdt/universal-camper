import { Award } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { getCompanyInfo } from '@/lib/config/site';
import { buildPageMetadata } from '@/lib/seo';
import { fetchWebTestimonials } from '@/lib/services/testimonial.service';

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: 'Awards, Trusted Partners & Verified Trekker Reviews | Universal Camper',
  description:
    'Trusted partners, expedition highlights across Everest and Garhwal, and verified customer testimonials on Universal Camper.',
  path: '/about/awards-reviews',
});

export default async function AwardsReviewsPage() {
  const company = getCompanyInfo();
  const testimonialsRes = await fetchWebTestimonials({ page: 1, limit: 6 });

  return (
    <>
      <PageBanner
        eyebrow="Recognition & Reviews"
        title="Partners, Expedition Milestones & Verified Reviews"
        subtitle="See the outdoor bodies we align with and hear directly from solo trekkers and group participants."
        image="/images/official/expedition-ebc-5364m.jpg"
        imageAlt="Universal Camper trekkers celebrating at Everest Base Camp"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'About', href: '/about' },
          { name: 'Awards & Reviews', href: '/about/awards-reviews' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
          <Award className="h-6 w-6 text-primary" />
          <span>Expedition Gallery Highlights</span>
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {company.expeditionHighlightsGallery.map((item) => (
            <div
              key={item.title}
              className="overflow-hidden rounded-xl border border-border bg-surface"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
              </div>
              <p className="p-3.5 text-xs font-bold text-ink">{item.title}</p>
            </div>
          ))}
        </div>
      </section>

      <TestimonialsSection initialItems={testimonialsRes.items} enableInfiniteScroll />
    </>
  );
}
