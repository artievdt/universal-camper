import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  Leaf,
  MapPin,
  Mountain,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { GovernmentRegistrationsSection } from '@/components/common/GovernmentRegistrationsSection';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { TrekFinder } from '@/components/home/TrekFinder';
import { TrekCard } from '@/components/treks/TrekCard';
import { buildTrekHref, slugify } from '@/lib/helper';
import { buildPageMetadata } from '@/lib/seo';
import { fetchWebBanners } from '@/lib/services/banner.service';
import { fetchCareers } from '@/lib/services/career.service';
import { fetchWebTestimonials } from '@/lib/services/testimonial.service';
import { fetchTrekLocations, getAllTreks } from '@/lib/services/trek.service';

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: 'Universal Camper | Guided Himalayan Treks & High-Altitude Expeditions',
  description:
    'Book safe, Leave-No-Trace Himalayan treks and expeditions across Uttarakhand, Himachal Pradesh, Kashmir, West Bengal, and Nepal with certified mountain leaders.',
  path: '/',
  keywords: [
    'Universal Camper',
    'Himalayan treks',
    'Uttarakhand treks',
    'Himachal treks',
    'Kashmir treks',
    'Everest Base Camp trek',
    'guided trekking India',
  ],
});

const DIFFICULTY_TIERS = [
  {
    grade: 'easy',
    label: 'Easy',
    summary: 'Ideal for first-time Himalayan trekkers and scenic weekend escapes.',
    image: '/images/generated/trek_valley_flowers_1796889135538.jpg',
  },
  {
    grade: 'moderate',
    label: 'Moderate',
    summary: 'Classic ridge lines, alpine lakes, and 4–6 day summit climbs.',
    image: '/images/generated/trek_hampta_valley_1796889134914.jpg',
  },
  {
    grade: 'difficult',
    label: 'Difficult',
    summary: 'High-altitude passes, glacial moraines, and expedition-grade trails.',
    image: '/images/generated/trek_everest_base_1796889135834.jpg',
  },
];

const SEASONS = [
  {
    slug: 'winter',
    label: 'Winter Snow',
    months: 'Dec – Feb',
    image: '/images/generated/trek_kedarkantha_snow_1796889134491.jpg',
  },
  {
    slug: 'spring',
    label: 'Spring Bloom',
    months: 'Mar – Apr',
    image: '/images/generated/trek_valley_flowers_1796889135538.jpg',
  },
  {
    slug: 'summer',
    label: 'Summer Passes',
    months: 'May – Jun',
    image: '/images/generated/trek_hampta_valley_1796889134914.jpg',
  },
  {
    slug: 'monsoon',
    label: 'Monsoon Valleys',
    months: 'Jul – Sep',
    image: '/images/generated/trek_kashmir_lakes_1796889133971.jpg',
  },
];

const SAFETY_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Certified Mountain Leaders',
    description:
      'Every departure is guided by NIM and NATHM trained trek leaders experienced in high-altitude rescue and wilderness first aid.',
  },
  {
    icon: Users,
    title: 'Small, Focused Batches',
    description:
      'Thoughtful guide-to-trekker ratios ensure personal pacing, attentive acclimatization checks, and quieter camps.',
  },
  {
    icon: Leaf,
    title: 'Leave-No-Trace Ethics',
    description:
      'We pack out every scrap of non-biodegradable waste, run low-impact kitchens, and hire local mountain support crews.',
  },
  {
    icon: Award,
    title: 'UTDB Registered Operator',
    description:
      'Operating since 2018 with transparent itineraries, verified safety gear, oxygen cylinders, and reliable base-camp logistics.',
  },
];

export default async function HomePage() {
  const [banners, treks, locations, testimonialsRes, careers] = await Promise.all([
    fetchWebBanners(),
    getAllTreks(),
    fetchTrekLocations(),
    fetchWebTestimonials({ page: 1, limit: 6 }),
    fetchCareers(),
  ]);

  const featuredTreks = treks.slice(0, 6);

  return (
    <>
      {/* 1. Full-bleed Live Banner Hero */}
      <HeroCarousel initialBanners={banners} />

      {/* 2. Floating Trek Finder Bar (Difficulty UI label -> `grade` backend key) */}
      <TrekFinder />

      {/* 3. Signature Live Treks */}
      <section
        aria-labelledby="featured-treks-heading"
        className="mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Handpicked Departures
            </p>
            <h2
              id="featured-treks-heading"
              className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl"
            >
              Signature Himalayan Treks
            </h2>
          </div>

          <Link
            href="/treks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View All Treks
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredTreks.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTreks.map((trek) => (
              <TrekCard key={trek._id} trek={trek} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-border bg-surface p-12 text-center">
            <Mountain className="mx-auto h-9 w-9 text-primary/70" />
            <h3 className="mt-3 font-display text-lg font-bold text-ink">
              Fresh Himalayan Departures Updating
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              Explore upcoming seasons or ask our trail team for a custom itinerary across
              Uttarakhand, Himachal Pradesh, Kashmir, or Nepal.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/suggest-trek"
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Suggest Me a Trek
              </Link>
              <Link
                href="/contact"
                className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
              >
                Talk to Our Team
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 4. Explore by Season */}
      <section aria-labelledby="seasons-heading" className="border-y border-border bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Plan Your Window
              </p>
              <h2
                id="seasons-heading"
                className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl"
              >
                Trek Through Every Himalayan Season
              </h2>
            </div>

            <Link
              href="/learn/best-time-to-visit"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Best Time Guide
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SEASONS.map((season) => (
              <Link
                key={season.slug}
                href={`/treks/category/season/${season.slug}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-primary-dark"
              >
                <img
                  src={season.image}
                  alt={`${season.label} Himalayan treks`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
                    {season.months}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold">{season.label}</h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-secondary-light transition-transform group-hover:translate-x-1">
                    Explore trails <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Browse by Difficulty (sends backend key `grade`) */}
      <section
        aria-labelledby="difficulty-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl pb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Match Your Experience
          </p>
          <h2
            id="difficulty-heading"
            className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl"
          >
            Choose by Difficulty
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Whether it is your first ridge walk or a high-altitude crossing above 15,000 ft, start
            with routes matched to your current fitness.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {DIFFICULTY_TIERS.map((tier) => (
            <Link
              key={tier.grade}
              href={`/treks/category/grade/${tier.grade}`}
              className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-primary/40 hover:shadow-md"
            >
              <div className="aspect-[16/10] overflow-hidden bg-surface-muted">
                <img
                  src={tier.image}
                  alt={`${tier.label} difficulty Himalayan treks`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-ink">{tier.label}</h3>
                  <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{tier.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Live Regions Directory */}
      {locations.length > 0 && (
        <section
          aria-labelledby="regions-heading"
          className="border-y border-border bg-surface-muted/50 py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  Across the Range
                </p>
                <h2
                  id="regions-heading"
                  className="mt-1.5 font-display text-2xl font-bold text-ink"
                >
                  Explore Trekking Regions
                </h2>
              </div>
              <Link href="/upcoming-treks" className="text-sm font-semibold text-primary hover:underline">
                View Upcoming Batches →
              </Link>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {locations.map((loc) => (
                <Link
                  key={loc.value}
                  href={`/treks/category/location/${encodeURIComponent(loc.value)}`}
                  className="group flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-4 transition hover:border-primary/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate font-display text-sm font-bold text-ink">
                      {loc.label}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Why Trek With Universal Camper */}
      <section
        aria-labelledby="why-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Built on Mountain Safety
            </p>
            <h2
              id="why-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-ink"
            >
              Thoughtful Expeditions Led by Locals
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink-muted sm:text-[15px]">
              From base-camp orientation and pulse-oximeter checks to warm nutritious meals at high
              altitude, Universal Camper designs every journey for comfort, confidence, and deep
              respect for fragile Himalayan ecosystems.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/about/safety-certifications"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Safety Standards
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/learn/fitness-guide"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
              >
                Fitness Guide
              </Link>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {SAFETY_PILLARS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="rounded-2xl border border-border bg-surface p-6">
                <Icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Live Testimonials */}
      <div className="border-t border-border bg-surface-muted/40">
        <TestimonialsSection initialItems={testimonialsRes.items} />
      </div>

      {/* 9. Government Registrations & Certifications */}
      <GovernmentRegistrationsSection />

      {/* 10. Open Careers Teaser (live from /careers/web) */}
      {careers.length > 0 && (
        <section
          aria-labelledby="careers-teaser-heading"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-border bg-surface p-8">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
                <Briefcase className="h-4 w-4" />
                Join Our Mountain Team
              </p>
              <h2
                id="careers-teaser-heading"
                className="mt-2 font-display text-2xl font-bold text-ink"
              >
                We’re Hiring: {careers[0].title}
                {careers.length > 1 ? ` + ${careers.length - 1} more` : ''}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Passionate about guiding, wilderness medicine, or sustainable travel operations?
                Build your career in the Himalayas with Universal Camper.
              </p>
            </div>
            <Link
              href="/careers"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover whitespace-nowrap shrink-0"
            >
              View Open Roles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* 11. Closing Editorial CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-primary-dark px-6 py-14 text-center text-white sm:px-12">
          <Compass className="mx-auto h-9 w-9 text-secondary" />
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Not Sure Which Trail Fits You Best?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            Tell us your preferred month, days available, and difficulty comfort — we will match
            you with the right Himalayan trek in seconds.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link
              href="/suggest-trek"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent/90"
            >
              Suggest Me a Trek
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={
                featuredTreks[0]
                  ? buildTrekHref(featuredTreks[0])
                  : `/treks/${slugify('explore')}`
              }
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              {featuredTreks[0] ? `Explore ${featuredTreks[0].name}` : 'Explore Treks'}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
