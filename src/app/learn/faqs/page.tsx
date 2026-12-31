import { JsonLd } from '@/components/common/JsonLd';
import { PageBanner } from '@/components/common/PageBanner';
import { FaqsClient } from '@/components/learn/FaqsClient';
import { getGeneralFaqs } from '@/lib/repositories/company.repository';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Frequently Asked Questions | Trekking with Universal Camper',
  description:
    'Answers to common questions about fitness requirements, inclusions, solo travel, winter weather cancellations, permits, and custom tours.',
  path: '/learn/faqs',
});

export default function FaqsPage() {
  const faqs = getGeneralFaqs();
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <PageBanner
        eyebrow="Learn · Support Answers"
        title="Frequently Asked Questions"
        subtitle="Clear answers on batch booking, solo departures, medical readiness, gear, and refund policies."
        image="/images/generated/trek_valley_flowers_1796889135538.jpg"
        imageAlt="Himalayan flower trail in Garhwal"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Learn', href: '/blogs' },
          { name: 'FAQs', href: '/learn/faqs' },
        ]}
      />

      <FaqsClient faqs={faqs} />
    </>
  );
}
