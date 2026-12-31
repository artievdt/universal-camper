import Link from 'next/link';

import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';
import { BlogsClient } from '@/components/blogs/BlogClient';
import { getAllBlogs } from '@/lib/repositories/blog.repository';

export const metadata = buildPageMetadata({
  title: 'Himalayan Trekking Blogs & Guides',
  description:
    'Expert articles from Universal Camper expedition leaders covering best seasons for Everest Base Camp, Kedarkantha, Valley of Flowers, packing, and high-altitude preparation.',
  path: '/blogs',
});

export default async function BlogsPage() {
  const initialBlogs = await getAllBlogs();

  return (
    <>
      <PageBanner
        eyebrow="Learn · Field Notes & Guides"
        title="Universal Camper Trekking Journal"
        subtitle="Seasonal timing insights, high-altitude gear checklists, and trail dispatches written by our expedition leaders."
        image="/images/generated/trek_everest_base_1796889135834.jpg"
        imageAlt="Everest Khumbu valley mountain expedition trail"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Learn & Blogs', href: '/blogs' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          <Link
            href="/learn/best-time-to-visit"
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary"
          >
            Best Time to Visit Guide
          </Link>

          <Link
            href="/learn/packing-checklist"
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary"
          >
            Packing Checklist
          </Link>

          <Link
            href="/learn/fitness-guide"
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary"
          >
            Fitness Preparation
          </Link>

          <Link
            href="/learn/faqs"
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary"
          >
            All FAQs
          </Link>
        </div>

        <BlogsClient initialBlogs={initialBlogs} />
      </section>
    </>
  );
}
