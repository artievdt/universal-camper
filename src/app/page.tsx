/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CloudSun,
  Compass,
  HeartPulse,
  Leaf,
  MapPin,
  Mountain,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { MotionSection } from '@/components/common/MotionSection';
import { TrekFinder } from '@/components/home/TrekFinder';
import { TrekCard } from '@/components/treks/TrekCard';
import { formatInr } from '@/lib/pricing';
import { getAllBatches } from '@/lib/repositories/batch.repository';
import { getCompanyInfo, getGeneralFaqs } from '@/lib/repositories/company.repository';
import { getAllTours } from '@/lib/repositories/content.repository';
import { getAllTreks, getFeaturedTreks } from '@/lib/repositories/trek.repository';
import { buildPageMetadata } from '@/lib/seo';
import { fetchWeatherSummaryForTreks } from '@/lib/weather';
import { GoogleReviewsSection } from '@/components/common/GoogleReviewsSection';
import { GovernmentRegistrationsSection } from '@/components/common/GovernmentRegistrationsSection';
import { getAllBlogs } from '@/lib/repositories/blog.repository';
import { HeroCarousel } from '@/components/home/HeroCarousel';

export const metadata = buildPageMetadata({
  title: 'Universal Camper | Guided Himalayan Treks & Expeditions Since 2018',
  description:
    'Book certified Himalayan treks and Nepal expeditions with Universal Camper. Kedarkantha, Hampta Pass, Kashmir Great Lakes, Valley of Flowers, Everest Base Camp & custom tours.',
  path: '/',
});

const BROWSE_REGIONS = [
  {
    name: 'Uttarakhand',
    slug: 'uttarakhand',
    caption: 'Kedarkantha, Kuari Pass, Valley of Flowers, Dayara Bugyal & Bali Pass',
    image: '/images/generated/trek_kedarkantha_snow_1796889134491.jpg',
  },
  {
    name: 'Himachal Pradesh',
    slug: 'himachal-pradesh',
    caption: 'Hampta Pass, Srikhand Mahadev & Kheerganga forest trails',
    image: '/images/generated/trek_hampta_valley_1796889134914.jpg',
  },
  {
    name: 'Jammu & Kashmir',
    slug: 'jammu-kashmir',
    caption: 'Kashmir Great Lakes high alpine tarn traverse out of Sonamarg',
    image: '/images/generated/trek_kashmir_lakes_1796889133971.jpg',
  },
  {
    name: 'Nepal Expeditions',
    slug: 'nepal',
    caption: 'Everest Base Camp & Everest 3 High Passes with NATHM Grade A leaders',
    image: '/images/generated/trek_everest_base_1796889135834.jpg',
  },
];

const SEASON_LINKS = [
  { label: 'Winter Snow', href: '/treks/category/season/winter', detail: 'Dec – Feb' },
  { label: 'Spring Trails', href: '/treks/category/season/spring', detail: 'Mar – Apr' },
  { label: 'Summer Meadows', href: '/treks/category/season/summer', detail: 'May – Jun' },
  { label: 'Monsoon Blooms', href: '/treks/category/season/monsoon', detail: 'Jul – Sep' },
  { label: 'Autumn Clarity', href: '/treks/category/season/autumn', detail: 'Sep – Nov' },
];

const MONTH_TILES = [
  { month: 'January', tag: 'Peak Snow' },
  { month: 'February', tag: 'Winter Ridges' },
  { month: 'March', tag: 'Spring Blooms' },
  { month: 'April', tag: 'Khumbu & Rhododendrons' },
  { month: 'May', tag: 'Summer Passes' },
  { month: 'June', tag: 'Glacial Crossings' },
  { month: 'July', tag: 'Alpine Lakes' },
  { month: 'August', tag: 'Flower Meadows' },
  { month: 'September', tag: 'Post-Monsoon' },
  { month: 'October', tag: 'Everest Clear Skies' },
  { month: 'November', tag: 'Crisp Autumn' },
  { month: 'December', tag: 'First Snowfall' },
];

export default async function HomePage() {
  const company = getCompanyInfo();
  const generalFaqs = getGeneralFaqs();
  const [featuredTreks, allTreks, allBatches, tours, blogs] = await Promise.all([
    getFeaturedTreks(),
    getAllTreks(),
    getAllBatches(),
    getAllTours(),
    getAllBlogs(),
  ]);

  const leavingSoonBatches = allBatches.filter((b: any) => b.status !== 'Full').slice(0, 4);
  const weatherStations = await fetchWeatherSummaryForTreks(
    allTreks.filter((t: any) =>
      [
        'kedarkantha-trek',
        'hampta-pass-trek',
        'kashmir-great-lakes-trek',
        'everest-base-camp-trek',
      ].includes(t.slug)
    )
  );

  return (
    <>
      <HeroCarousel />
      <TrekFinder />

      <MotionSection className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Upcoming Fixed Departures
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">Leaving Soon Batches</h2>
          </div>
          <Link
            href="/upcoming-treks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View Full Departure Calendar
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {leavingSoonBatches.map((batch: any) => (
            <div
              key={batch.batchId}
              className="flex flex-col justify-between rounded-lg border border-border bg-surface p-5 shadow-xs transition hover:border-primary/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium text-ink-muted">
                    {batch.month}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      batch.status === 'Filling Fast'
                        ? 'bg-accent/15 text-accent'
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    {batch.status} · {batch.availableSeats} left
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-ink">
                  <Link href={`/treks/${batch.trekSlug}`} className="hover:text-primary">
                    {batch.trekName}
                  </Link>
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  <Calendar className="mr-1 inline h-3.5 w-3.5 text-primary" />
                  {batch.departureDateIso} to {batch.returnDateIso}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  <MapPin className="mr-1 inline h-3.5 w-3.5 text-primary" />
                  {batch.pickupPoint}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3">
                <span className="font-display text-base font-bold tabular-nums text-primary">
                  {formatInr(batch.priceInr)}
                </span>
                <Link
                  href={`/booking?trek=${batch.trekSlug}&batch=${batch.batchId}`}
                  className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
                >
                  Reserve Seat
                </Link>
              </div>
            </div>
          ))}
        </div>
      </MotionSection>

      {/* Browse by Region & Season */}
      <section className="border-y border-border bg-surface-muted/50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Curated Trails Across India &amp; Nepal
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">
                Browse by Region &amp; Season
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {SEASON_LINKS.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-primary hover:text-primary"
                >
                  {s.label} · {s.detail}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BROWSE_REGIONS.map((region) => (
              <Link
                key={region.slug}
                href={`/treks/category/location/${region.slug}`}
                className="group relative flex h-64 items-end overflow-hidden rounded-lg border border-border bg-primary-dark p-5 text-white shadow-sm"
              >
                <img
                  src={region.image}
                  alt={`${region.name} treks with Universal Camper`}
                  className="absolute inset-0 h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="relative">
                  <h3 className="text-lg font-bold text-white">{region.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-secondary-light">
                    {region.caption}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Browse Treks by Month */}
          <div className="mt-10 rounded-2xl border border-border bg-surface p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                  Monthly Departure Window
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink">Browse Treks by Month</h3>
              </div>
              <Link
                href="/learn/best-time-to-visit"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Read Seasonal Planning Guide →
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
              {MONTH_TILES.map((item) => (
                <Link
                  key={item.month}
                  href={`/treks/category/month/${item.month.toLowerCase()}`}
                  className="group rounded-lg border border-border bg-canvas px-3.5 py-2.5 transition hover:border-primary hover:bg-primary hover:text-white"
                >
                  <p className="text-sm font-bold text-ink group-hover:text-white">{item.month}</p>
                  <p className="text-[11px] text-ink-muted group-hover:text-secondary-light">
                    {item.tag}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Himalayan Treks */}
      <MotionSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Signature Routes
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">
              Popular Himalayan Treks &amp; Expeditions
            </h2>
          </div>
          <Link
            href="/treks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View All {allTreks.length} Routes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredTreks.slice(0, 6).map((trek: any) => (
            <TrekCard key={trek.id} trek={trek} />
          ))}
        </div>
      </MotionSection>

      {/* Why Choose Universal Camper */}
      <section className="border-y border-border bg-primary-dark py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
              Why Universal Camper
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Grounded in Safety, Certified Leadership &amp; Respect for the Peaks
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-white/10 bg-white/5 p-6">
              <ShieldCheck className="h-6 w-6 text-accent" />
              <h3 className="mt-4 text-base font-bold">UTDB, NIM &amp; NATHM Certified</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-light">
                Registered with Uttarakhand Tourism Development Board with NIM Advance Grade A and
                NATHM Grade A expedition leads.
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-6">
              <HeartPulse className="h-6 w-6 text-accent" />
              <h3 className="mt-4 text-base font-bold">Wilderness First Aid &amp; Rescue</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-light">
                Leaders carry medical kits, oxygen cylinders, oximeters, and mountain rescue gear
                with trained search-and-rescue operators.
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-6">
              <Leaf className="h-6 w-6 text-accent" />
              <h3 className="mt-4 text-base font-bold">Conservation &amp; Biodiversity</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-light">
                Dedicated to zero-litter Leave-No-Trace campsites and local porter/homestay welfare
                across Uttarakhand, Himachal, Kashmir &amp; Nepal.
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-6">
              <Compass className="h-6 w-6 text-accent" />
              <h3 className="mt-4 text-base font-bold">Solo-Friendly Fixed Batches</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-light">
                Transparent base-to-base pricing, gear rental guidance, and welcoming batch sizes
                for solo trekkers and private groups.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/15 bg-black/25 p-5">
            <div>
              <p className="text-sm font-bold text-white">
                Training, Safety, Certifications &amp; Rescue Protocols
              </p>
              <p className="mt-1 text-xs text-secondary-light">
                UTDB Registration UTTR/UTTARKASHI/13-2022/005582 · NIM Advance Grade A · NATHM Grade
                A Nepal Leaders · Oxygen &amp; Pulse Oximeter Checks
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/about/safety-certifications"
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-primary-hover"
              >
                Inspect Safety &amp; Certificates
              </Link>
              <Link
                href="/learn/fitness-guide"
                className="rounded-lg border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Fitness Preparation Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Director & Team Introduction */}
      <MotionSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Leadership Since {company.foundedYear}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
              Led by Climbers Who Know Every Pass &amp; Ridgeline
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">{company.director.bio}</p>

            <div className="mt-5 rounded-lg border border-border bg-surface p-4">
              <p className="text-sm font-bold text-ink">
                {company.director.name} · {company.director.role}
              </p>
              <p className="mt-1 text-xs text-ink-muted">{company.director.certificateLabel}</p>
              <p className="mt-2.5 text-xs text-ink-muted">
                Notable expeditions: {company.director.notableExpeditions.join(' · ')}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Meet Full Operations Team
              </Link>
              <Link
                href="/about/safety-certifications"
                className="rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-muted"
              >
                Inspect Official Certificates
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7 xl:grid-cols-4">
            <div className="overflow-hidden rounded-lg border-2 border-primary/40 bg-surface shadow-sm">
              <div className="aspect-[4/4] overflow-hidden bg-surface-muted">
                <img
                  src={company.director.photo}
                  alt={`${company.director.name} — ${company.director.role}`}
                  className="h-full w-full object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div className="p-3.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent">
                  Director
                </span>
                <h3 className="text-sm font-bold text-ink">{company.director.name}</h3>
                <p className="mt-0.5 text-[11px] font-medium text-primary">
                  NIM Advance Grade A Lead
                </p>
              </div>
            </div>

            {company.teamMembers.map((member) => (
              <div
                key={member.name}
                className="overflow-hidden rounded-lg border border-border bg-surface shadow-xs"
              >
                <div className="aspect-[4/4] overflow-hidden bg-surface-muted">
                  <img
                    src={member.photo}
                    alt={`${member.name} — ${member.role}`}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-bold text-ink">{member.name}</h3>
                  <p className="mt-0.5 text-[11px] font-medium text-primary">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </MotionSection>

      {/* Live Mountain Weather Snapshot */}
      <section className="border-y border-border bg-surface-muted/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Open-Meteo Live Telemetry
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">
                Live Himalayan Basecamp Weather
              </h2>
            </div>
            <Link
              href="/trek-updates"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              View All Trail Advisories &amp; Forecasts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {weatherStations.map((point) => (
              <Link
                key={point.trekSlug}
                href={`/treks/${point.trekSlug}`}
                className="rounded-lg border border-border bg-surface p-4 transition hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-primary">{point.region}</span>
                  <CloudSun className="h-4 w-4 text-accent" />
                </div>
                <p className="mt-1.5 text-sm font-bold text-ink">{point.locationLabel}</p>
                {point.source === 'open-meteo-live' ? (
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="font-display text-2xl font-bold tabular-nums text-ink">
                      {point.temperatureC}°C
                    </span>
                    <span className="text-xs text-ink-muted">
                      {point.weatherLabel} · {point.windSpeedKmh} km/h
                    </span>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-ink-muted">{point.weatherLabel}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate, Custom & Group Tours */}
      <MotionSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Tours &amp; Custom Expeditions
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">
              Tailored Group, Corporate &amp; Academic Departures
            </h2>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Request Custom Itinerary
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tours.map((tour: any) => (
            <Link
              key={tour.slug}
              href={`/tours/${tour.slug}`}
              className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-xs transition hover:border-primary/40"
            >
              <div className="aspect-[16/10] overflow-hidden bg-surface-muted">
                <img
                  src={tour.heroImage}
                  alt={tour.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Users className="h-3.5 w-3.5" />
                  <span>Custom Program</span>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-ink group-hover:text-primary">
                  {tour.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-ink-muted">{tour.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </MotionSection>

      {/* Latest Blogs & FAQs */}
      <section className="border-t border-border bg-surface py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Field Guides &amp; Insights
                </p>
                <h2 className="mt-1 text-2xl font-bold text-ink">Latest Blogs</h2>
              </div>
              <Link href="/blogs" className="text-xs font-semibold text-primary hover:underline">
                View All Articles →
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {blogs.slice(0, 4).map((post: any) => (
                <Link
                  key={post.id}
                  href={`/blogs/${post.slug}`}
                  className="group overflow-hidden rounded-lg border border-border bg-canvas transition hover:border-primary/40"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={post.coverImage}
                      alt={post.imageAlt}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-semibold text-primary">
                      {post.category} · {post.readTimeMinutes} min read
                    </p>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-ink group-hover:text-primary">
                      {post.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Common Questions
                </p>
                <h2 className="mt-1 text-2xl font-bold text-ink">Quick Trekker FAQs</h2>
              </div>
              <Link
                href="/learn/faqs"
                className="text-xs font-semibold text-primary hover:underline"
              >
                All FAQs →
              </Link>
            </div>
            <div className="mt-6 space-y-3">
              {generalFaqs.slice(0, 4).map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-lg border border-border bg-canvas p-4"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink">
                    <span>{faq.question}</span>
                    <Mountain className="h-4 w-4 shrink-0 text-primary transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
        <GovernmentRegistrationsSection />
        <GoogleReviewsSection />
      </section>
    </>
  );
}
