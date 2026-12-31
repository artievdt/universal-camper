import { JsonLd } from '@/components/common/JsonLd';
import { PageBanner } from '@/components/common/PageBanner';
import { FaqsClient } from '@/components/learn/FaqsClient';
import { buildFaqJsonLd, buildPageMetadata } from '@/lib/seo';
import { fetchFaqs } from '@/lib/services/faq.service';

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: 'Trekking FAQs — Fitness, Permits, Cancellation & Gear | Universal Camper',
  description:
    'Find answers about Himalayan trek difficulty, batch dates, refund policies, pickup cities, altitude safety, and packing essentials.',
  path: '/learn/faqs',
});

export default async function FaqsPage() {
  const faqRes = await fetchFaqs({ page: 1, limit: 50 });
  const faqLd = buildFaqJsonLd(faqRes.items);

  return (
    <>
      {faqLd && <JsonLd data={faqLd} />}
      <PageBanner
        eyebrow="Trekker Help Center"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about preparing for and booking a Universal Camper Himalayan trek."
        image="/images/generated/trek_valley_flowers_1796889135538.jpg"
        imageAlt="Himalayan trekking frequently asked questions"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Learn', href: '/learn/faqs' },
          { name: 'FAQs', href: '/learn/faqs' },
        ]}
      />
      <FaqsClient faqs={faqRes.items} />
    </>
  );
}
