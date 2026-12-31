import Link from 'next/link';
import { Calendar, Sun } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Best Time to Visit Himalayan Treks | Month & Season Guide',
  description:
    'Month-by-month Himalayan trekking calendar covering Winter snow treks, Spring blooms, Summer high passes, Monsoon valleys, and Autumn Everest clarity.',
  path: '/learn/best-time-to-visit',
});

const SEASONS = [
  {
    name: 'Winter (December – February)',
    href: '/treks/category/season/winter',
    highlights: 'Kedarkantha, Kuari Pass, Dayara Bugyal, Brahmatal, Tungnath–Chandrashila',
    summary:
      'Sub-zero nights and deep pine-forest snow across Uttarakhand. Requires 4-layer clothing, waterproof high-ankle boots, and microspikes supplied on trail.',
  },
  {
    name: 'Spring (March – April)',
    href: '/treks/category/season/spring',
    highlights: 'Everest Base Camp, Kuari Pass, Sandakphu Phalut, Deoriatal–Chandrashila',
    summary:
      'Blooming crimson rhododendrons along eastern and Garhwal ridges alongside crisp morning skies in Nepal Khumbu.',
  },
  {
    name: 'Summer (May – June)',
    href: '/treks/category/season/summer',
    highlights: 'Hampta Pass, Har Ki Dun, Rupin Pass, Bali Pass, Gaumukh Tapovan, Kheerganga',
    summary:
      'Snow bridges melt across 14,000–16,000 ft passes in Himachal and Garhwal, opening dramatic river valleys and high meadows.',
  },
  {
    name: 'Monsoon (July – September)',
    href: '/treks/category/season/monsoon',
    highlights:
      'Kashmir Great Lakes, Valley of Flowers & Hemkund Sahib, Hampta Pass, Srikhand Mahadev',
    summary:
      'Rain-shadow Kashmir basins shine with turquoise glacial tarns while Valley of Flowers erupts into dense alpine wildflower meadows.',
  },
  {
    name: 'Autumn (September – November)',
    href: '/treks/category/season/autumn',
    highlights: 'Everest 3 High Passes, Everest Base Camp, Bali Pass, Gaumukh Tapovan, Har Ki Dun',
    summary:
      'Post-monsoon clarity delivers razor-sharp panoramas across Nanda Devi, Gangotri, and the Khumbu massif.',
  },
];

export default function BestTimeToVisitPage() {
  return (
    <>
      <PageBanner
        eyebrow="Learn · Seasonal Planning"
        title="Best Time to Trek in the Himalayas"
        subtitle="Understand snow windows, rhododendron blooms, monsoon rain-shadows, and autumn visibility across India and Nepal."
        image="/images/generated/trek_hampta_valley_1796889134914.jpg"
        imageAlt="Himalayan seasonal meadows and snow peaks"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Learn', href: '/blogs' },
          { name: 'Best Time to Visit', href: '/learn/best-time-to-visit' },
        ]}
      />

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-5">
          {SEASONS.map((season) => (
            <div
              key={season.name}
              className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
                  <Sun className="h-5 w-5 text-primary" />
                  <span>{season.name}</span>
                </h2>
                <Link
                  href={season.href}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Explore matching treks →
                </Link>
              </div>
              <p className="mt-2 text-xs font-semibold text-ink-muted">
                <Calendar className="mr-1 inline h-3.5 w-3.5 text-primary" />
                Top Routes: {season.highlights}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{season.summary}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
