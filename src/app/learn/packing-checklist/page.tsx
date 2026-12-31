import Link from 'next/link';
import { Backpack, CheckCircle2 } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Himalayan Trekking Packing & Gear Checklist',
  description:
    'Complete layering, footwear, medical, ID, and trail-gear packing checklist recommended by Universal Camper mountaineering leaders.',
  path: '/learn/packing-checklist',
});

const GEAR_GROUPS = [
  {
    title: 'Footwear & Lower Layers',
    items: [
      'High-ankle waterproof trekking shoes with good Vibram/rubber grip (worn in before departure)',
      '3 pairs synthetic moisture-wicking trekking socks + 2 pairs warm woollen socks',
      '2 quick-dry synthetic trek pants (avoid denim jeans completely)',
      'Thermal bottom base layer (required above 9,000 ft and all winter snow trails)',
    ],
  },
  {
    title: 'Torso Layering System',
    items: [
      '2 moisture-wicking synthetic t-shirts / full-sleeve sun shirts',
      '1 warm fleece mid-layer jacket',
      '1 insulated down or synthetic puffer jacket (-10°C comfort rating for winter/passes)',
      '1 waterproof breathable hardshell rain jacket or rain poncho',
    ],
  },
  {
    title: 'Head, Hands & Trail Hardware',
    items: [
      'Sun cap + warm woollen beanie/balaclava + neck gaiter/buff',
      'UV400 wraparound sunglasses (essential for high-altitude glare and snow)',
      'Waterproof insulated gloves + inner fleece liner gloves',
      'Headlamp with spare batteries + 2 sturdy trekking poles',
      '50–60L comfortable rucksack with rain cover + 2 × 1L insulated/reusable bottles',
    ],
  },
  {
    title: 'Mandatory Documents & Personal Kit',
    items: [
      'Original Government Photo ID + 2 photocopies + 2 passport photographs',
      'Signed medical & disclaimer certificate',
      'SPF 50 sunscreen, lip balm, blister tape, personal prescription medicines',
    ],
  },
];

export default function PackingChecklistPage() {
  return (
    <>
      <PageBanner
        eyebrow="Learn · Gear Preparation"
        title="Himalayan Trekking Packing Checklist"
        subtitle="Smart four-season layering keeps your backpack light on ascents and keeps you warm safely at alpine camps."
        image="/images/official/camp-meadow.png"
        imageAlt="Trekking tents in green alpine valley"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Learn', href: '/blogs' },
          { name: 'Packing Checklist', href: '/learn/packing-checklist' },
        ]}
      />

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {GEAR_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
            >
              <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
                <Backpack className="h-5 w-5 text-primary" />
                <span>{group.title}</span>
              </h2>
              <ul className="mt-4 space-y-2.5">
                {group.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-sm text-ink">
          Need rental advice before your departure? Contact our Sankri, Manali, or Rishikesh gear
          desk at <span className="font-semibold">+91 8777208318</span> or{' '}
          <Link href="/contact" className="font-semibold text-primary underline">
            message us online
          </Link>
          .
        </div>
      </section>
    </>
  );
}
