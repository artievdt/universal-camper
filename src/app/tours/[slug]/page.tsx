import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, Compass } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getAllTours, getTourBySlug } from '@/lib/repositories/content.repository';
import { buildPageMetadata } from '@/lib/seo';

export async function generateStaticParams() {
  const tours = await getAllTours();
  return tours.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tour = await getTourBySlug(slug);
  if (!tour) {
    return buildPageMetadata({
      title: 'Tours & Customization',
      description: 'Custom Himalayan tours by Universal Camper.',
      path: `/tours/${slug}`,
    });
  }

  return buildPageMetadata({
    title: tour.title,
    description: `${tour.subtitle}. ${tour.description}`,
    path: `/tours/${tour.slug}`,
    image: tour.heroImage,
  });
}

export default async function TourPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ trek?: string }>;
}) {
  const { slug } = await params;
  const { trek } = await searchParams;
  const tour = await getTourBySlug(slug);
  if (!tour) {
    notFound();
  }

  const allTours = await getAllTours();

  return (
    <>
      <PageBanner
        eyebrow="Tours & Custom Programs"
        title={tour.title}
        subtitle={tour.subtitle}
        image={tour.heroImage}
        imageAlt={tour.title}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Tours & Customization', href: '/tours/corporate' },
          { name: tour.title, href: `/tours/${tour.slug}` },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Program Switcher Tabs */}
        <div className="mb-10 flex flex-wrap gap-2">
          {allTours.map((item) => (
            <Link
              key={item.slug}
              href={`/tours/${item.slug}`}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                item.slug === tour.slug
                  ? 'bg-primary text-white'
                  : 'border border-border bg-surface text-ink hover:bg-surface-muted'
              }`}
            >
              {item.title}
            </Link>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h2 className="text-2xl font-bold text-ink">Program Overview</h2>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">{tour.description}</p>

              <ul className="mt-5 space-y-2.5">
                {tour.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-ink-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-bold text-ink">Sample Itineraries</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {tour.sampleItineraries.map((sample) => (
                  <div
                    key={sample.name}
                    className="rounded-lg border border-border bg-surface p-5 shadow-xs"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Compass className="h-3.5 w-3.5" />
                      <span>
                        {sample.duration} · {sample.region}
                      </span>
                    </div>
                    <h4 className="mt-2 text-base font-bold text-ink">{sample.name}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                      {sample.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {tour.faqs.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-ink">Program FAQs</h3>
                <div className="mt-3 space-y-3">
                  {tour.faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="rounded-lg border border-border bg-surface p-4"
                    >
                      <summary className="cursor-pointer text-sm font-semibold text-ink">
                        {faq.question}
                      </summary>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <EnquiryForm
              enquiryType={tour.slug}
              defaultDestination={trek || ''}
              showOrganizationField={tour.slug === 'corporate' || tour.slug === 'school-college'}
              heading={`Request a ${tour.slug === 'customized' ? 'Custom Trek' : 'Program'} Quote`}
            />
          </div>
        </div>
      </section>
    </>
  );
}
