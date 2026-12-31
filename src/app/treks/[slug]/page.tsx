/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  Backpack,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Gauge,
  HelpCircle,
  Image as ImageIcon,
  MapPin,
  Mountain,
  Route,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { JsonLd } from '@/components/common/JsonLd';
import { PageBanner } from '@/components/common/PageBanner';
import { SafeImage } from '@/components/common/SafeImage';
import { TrekDetailActions } from '@/components/treks/TrekDetailActions';
import { formatDifficultyLabel, getImageUrl } from '@/lib/helper';
import { buildPageMetadata, buildTrekJsonLd } from '@/lib/seo';
import { fetchTrekById, getTrekBySlug, normalizeTrekRecord } from '@/lib/services/trek.service';
import type { Trek } from '@/types/domain';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

type AnyRecord = Record<string, any>;

function unwrapResponse(response: any): AnyRecord | null {
  let result = response;
  for (let i = 0; i < 4; i += 1) {
    if (!result || typeof result !== 'object') break;
    if (result.data !== undefined) {
      result = result.data;
      continue;
    }
    if (result.result !== undefined) {
      result = result.result;
      continue;
    }
    if (result.trek !== undefined) {
      result = result.trek;
      continue;
    }
    break;
  }
  return result && typeof result === 'object' ? result : null;
}

function getValue(obj: AnyRecord | null | undefined, keys: string[]) {
  if (!obj) return undefined;
  for (const key of keys) {
    const val = obj[key];
    if (
      val !== undefined &&
      val !== null &&
      val !== '' &&
      !(Array.isArray(val) && val.length === 0)
    ) {
      return val;
    }
  }
  return undefined;
}

function getText(value: any): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
  if (Array.isArray(value)) return value.map(getText).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    return getText(
      value.name ?? value.title ?? value.label ?? value.value ?? value.description ?? value.text
    );
  }
  return '';
}

function getArray(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.list)) return value.list;
  return [];
}

function getListItems(value: any): string[] {
  return getArray(value).map(getText).filter(Boolean);
}

function getImageList(trek: AnyRecord): string[] {
  const gallery = getArray(getValue(trek, ['galleryImages', 'gallery', 'images', 'photos']));
  const banners = getArray(trek.bannerImages);
  const thumb = getImageUrl(getValue(trek, ['thumbnail', 'thumbnailUrl', 'coverImage', 'image']));
  const hero = getImageUrl(getValue(trek, ['heroImage', 'bannerImage', 'banner']));
  const all = [
    hero,
    thumb,
    ...banners.map((b) => getImageUrl(typeof b === 'string' ? b : b?.image ?? b?.url)),
    ...gallery.map((g) => getImageUrl(typeof g === 'string' ? g : g?.image ?? g?.url ?? g?.src)),
  ].filter(Boolean);
  return [...new Set(all)];
}

function getItinerary(trek: AnyRecord): AnyRecord[] {
  return getArray(
    getValue(trek, [
      'itinerary',
      'days',
      'dayWiseItinerary',
      'trekItinerary',
      'itineraries',
      'dayDetails',
    ])
  )
    .filter((day) => day && typeof day === 'object')
    .sort((a, b) => {
      const first = Number(a.day ?? a.dayNumber ?? a.sequence ?? a.order ?? 0);
      const second = Number(b.day ?? b.dayNumber ?? b.sequence ?? b.order ?? 0);
      return first - second;
    });
}

function getFaqs(trek: AnyRecord): { question: string; answer: string }[] {
  return getArray(getValue(trek, ['faqs', 'faq', 'faqIds', 'frequentlyAskedQuestions']))
    .filter((f) => f && typeof f === 'object')
    .map((f) => ({
      question: getText(f.question ?? f.que ?? f.title),
      answer: getText(f.answer ?? f.description ?? f.content),
    }))
    .filter((f) => Boolean(f.question && f.answer));
}

function parseDurationDays(trek: AnyRecord): number {
  const direct = Number(trek.durationDays ?? trek.totalDays ?? trek.days ?? NaN);
  if (Number.isFinite(direct) && direct > 0) return direct;
  const highlights = getArray(trek.highlights);
  const found = highlights.find((h) =>
    ['days', 'duration'].includes(String(h?.key ?? '').toLowerCase())
  );
  const match = String(found?.value ?? trek.duration ?? '').match(/\d+/);
  return match ? Math.max(1, Number(match[0])) : 5;
}

async function resolveTrekData(slug: string, query: Record<string, string | string[] | undefined>) {
  const queryId = Object.keys(query).find((key) => /^[a-f\d]{24}$/i.test(key));
  const idParam = typeof query.id === 'string' && /^[a-f\d]{24}$/i.test(query.id) ? query.id : undefined;
  let trekId = queryId || idParam;

  if (!trekId) {
    const matched = await getTrekBySlug(slug);
    trekId = matched?._id;
  }

  if (!trekId) return null;

  try {
    const response = await fetchTrekById(trekId);
    const unwrapped = unwrapResponse(response);
    return unwrapped ? { raw: unwrapped, trekId } : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const resolved = await resolveTrekData(slug, query);

  if (!resolved) {
    return buildPageMetadata({
      title: 'Trek Details | Universal Camper',
      description: 'Explore guided Himalayan treks, itineraries, difficulty ratings, and departure dates.',
      path: `/treks/${slug}`,
    });
  }

  const trek = resolved.raw;
  const name = getText(trek.name) || slug;
  const description =
    getText(trek.shortDescription ?? trek.longDescription) ||
    `Book the ${name} with certified Universal Camper mountain leaders.`;
  const image = getImageList(trek)[0];

  return buildPageMetadata({
    title: `${name} — Itinerary, Difficulty & Booking`,
    description,
    path: `/treks/${slug}`,
    image,
    keywords: [name, `${name} trek`, `${name} itinerary`, getText(trek.state?.name), 'Himalayan trek'].filter(
      Boolean
    ),
  });
}

export default async function TrekDetailsPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const resolved = await resolveTrekData(slug, query);

  if (!resolved) {
    notFound();
  }

  const { raw: trek, trekId } = resolved;
  const normalizedTrek: Trek = normalizeTrekRecord({ ...trek, _id: trekId });

  const name = getText(trek.name) || slug;
  const region = getText(trek.state?.name ?? trek.region ?? trek.location ?? trek.destination);
  const difficulty = formatDifficultyLabel(
    getText(trek.grade ?? trek.difficulty ?? trek.difficultyLevel)
  );
  const durationDays = parseDurationDays(trek);
  const durationText = getText(trek.duration) || `${durationDays} Days`;
  const altitude = getText(
    trek.maxAltitudeLabel ?? trek.maxAltitude ?? trek.altitude ?? trek.highestAltitude
  );
  const shortDescription = getText(trek.shortDescription ?? trek.tagline ?? trek.subtitle);
  const overview = getText(trek.longDescription ?? trek.overview ?? trek.description);
  const fitnessRequirement = getText(trek.fitnessRequirement ?? trek.fitness ?? trek.fitnessLevel);
  const bestMonths = getText(trek.months ?? trek.bestMonths ?? trek.bestTime ?? trek.season);
  const baseCamp = getText(trek.baseCamp ?? trek.basecamp ?? trek.startingPoint);
  const pickupPoint = getText(trek.pickupPoint ?? trek.pickupLocation ?? trek.pickup);

  const numericPrice = Number(
    getValue(trek, ['startingPriceInr', 'price', 'startingPrice', 'discountedPrice', 'basePrice']) ?? 0
  );
  const unitPriceInr = Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : 0;

  const highlights = getArray(trek.highlights ?? trek.keyHighlights)
    .map((h) => (typeof h === 'object' && h?.key && h?.value ? `${h.key}: ${h.value}` : getText(h)))
    .filter(Boolean);
  const inclusions = getListItems(trek.inclusions ?? trek.inclusion ?? trek.included);
  const exclusions = getListItems(trek.exclusions ?? trek.exclusion ?? trek.notIncluded);
  const packingItems = getListItems(
    trek.thingsToCarry ?? trek.thingsToCarryIds ?? trek.packingEssentials ?? trek.packingList
  );
  const contentTabs = getArray(trek.contentTabs).filter(
    (tab) => tab && typeof tab === 'object' && getText(tab.title ?? tab.heading) && getText(tab.content ?? tab.description)
  );
  const itinerary = getItinerary(trek);
  const faqs = getFaqs(trek);
  const galleryImages = getImageList(trek);
  const bannerImage = galleryImages[0] || '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

  const departures = getArray(trek.departures)
    .filter((d) => d && typeof d === 'object')
    .map((d, i) => {
      const start = getText(d.startDate ?? d.departureDate ?? d.fromDate);
      const end = getText(d.endDate ?? d.returnDate ?? d.toDate);
      const depPrice = Number(d.price ?? d.amount ?? NaN);
      const seats = Number(d.availableSeats ?? d.seats ?? NaN);
      const label = start
        ? `${start.slice(0, 10)}${end ? ` to ${end.slice(0, 10)}` : ''}`
        : `Batch ${i + 1}`;
      return {
        id: String(d._id ?? d.id ?? `dep-${i}`),
        label,
        date: start ? start.slice(0, 10) : '',
        price: Number.isFinite(depPrice) && depPrice > 0 ? depPrice : undefined,
        seats: Number.isFinite(seats) ? Math.max(0, seats) : undefined,
      };
    });

  const jsonLdTrek: Trek = {
    ...normalizedTrek,
    name,
    overview: overview || shortDescription,
    difficulty: difficulty || normalizedTrek.grade,
    heroImage: bannerImage,
    startingPriceInr: (unitPriceInr > 0 ? unitPriceInr : null) as null,
    baseCamp: baseCamp || region,
    faqs,
    itinerary: itinerary.map((day, idx) => ({
      day: Number(day.day ?? day.dayNumber ?? idx + 1),
      title: getText(day.title ?? day.dayTitle ?? day.name) || `Day ${idx + 1}`,
      summary: getText(day.summary ?? day.description ?? day.content),
    })),
  };

  const quickFacts = [
    { label: 'Duration', value: durationText, icon: Clock },
    { label: 'Max Altitude', value: altitude, icon: Mountain },
    { label: 'Difficulty', value: difficulty, icon: Gauge },
    { label: 'Best Time', value: bestMonths, icon: Calendar },
    { label: 'Base Camp', value: baseCamp, icon: MapPin },
    { label: 'Pickup', value: pickupPoint, icon: Compass },
  ].filter((f) => Boolean(f.value));

  return (
    <>
      <JsonLd data={buildTrekJsonLd(jsonLdTrek)} />

      <PageBanner
        eyebrow={[region, difficulty ? `Difficulty: ${difficulty}` : ''].filter(Boolean).join(' · ')}
        title={name}
        subtitle={shortDescription}
        image={bannerImage}
        imageAlt={`${name} — Universal Camper Himalayan Trek`}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Treks', href: '/treks' },
          { name, href: `/treks/${slug}?${trekId}` },
        ]}
      />

      {quickFacts.length > 0 && (
        <section aria-label="Quick trek specifications" className="border-b border-border bg-surface py-6">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-6 lg:px-8">
            {quickFacts.map(({ label, value, icon: Icon }) => (
              <div key={label} className="min-w-0">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {label}
                </span>
                <p className="mt-1.5 break-words font-display text-sm font-bold text-ink sm:text-base">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
        {/* Main Editorial Content */}
        <article className="min-w-0 space-y-12 lg:col-span-8">
          {(overview || highlights.length > 0) && (
            <section aria-labelledby="overview-heading">
              <div className="mb-4 flex items-center gap-2.5">
                <Compass className="h-5 w-5 text-primary" />
                <h2 id="overview-heading" className="font-display text-2xl font-bold text-ink">
                  Trek Overview
                </h2>
              </div>
              {overview && (
                <p className="whitespace-pre-line text-sm leading-8 text-ink-muted sm:text-[15px]">
                  {overview}
                </p>
              )}

              {highlights.length > 0 && (
                <div className="mt-6">
                  <h3 className="mb-3 font-display text-base font-bold text-ink">Key Highlights</h3>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {highlights.map((item, idx) => (
                      <li
                        key={`${item}-${idx}`}
                        className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3.5 text-sm text-ink-muted"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {contentTabs.map((tab, idx) => (
            <section key={idx} className="border-t border-border pt-8">
              <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                {getText(tab.title ?? tab.heading)}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-8 text-ink-muted">
                {getText(tab.content ?? tab.description)}
              </p>
            </section>
          ))}

          {fitnessRequirement && (
            <section className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="h-5 w-5 text-primary" />
                <h2 className="font-display text-lg font-bold text-ink">
                  Fitness &amp; Preparation Requirement
                </h2>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted">
                {fitnessRequirement}
              </p>
            </section>
          )}

          {itinerary.length > 0 && (
            <section aria-labelledby="itinerary-heading">
              <div className="mb-5 flex items-center gap-2.5">
                <Calendar className="h-5 w-5 text-primary" />
                <h2 id="itinerary-heading" className="font-display text-2xl font-bold text-ink">
                  Day-by-Day Itinerary
                </h2>
              </div>
              <div className="space-y-4">
                {itinerary.map((day, idx) => {
                  const dayNum = getText(day.day ?? day.dayNumber ?? day.sequence) || String(idx + 1);
                  const title = getText(day.title ?? day.dayTitle ?? day.name);
                  const desc = getText(day.summary ?? day.description ?? day.content);
                  const alt = getText(day.altitudeFt ?? day.altitude ?? day.elevation);
                  const dist = getText(day.distance ?? day.distanceKm);
                  return (
                    <div
                      key={`${dayNum}-${idx}`}
                      className="flex gap-4 rounded-xl border border-border bg-surface p-5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold tabular-nums text-white">
                        {dayNum}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-display text-base font-bold text-ink">
                            Day {dayNum}: {title || 'Trail Day'}
                          </h3>
                          {(alt || dist) && (
                            <span className="flex items-center gap-2 text-xs text-ink-muted">
                              {alt && (
                                <span className="inline-flex items-center gap-1">
                                  <Mountain className="h-3.5 w-3.5 text-primary" />
                                  {alt}
                                </span>
                              )}
                              {dist && (
                                <span className="inline-flex items-center gap-1">
                                  <Route className="h-3.5 w-3.5 text-primary" />
                                  {dist}
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                        {desc && (
                          <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink-muted">
                            {desc}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {(inclusions.length > 0 || exclusions.length > 0) && (
            <section className="grid gap-5 sm:grid-cols-2">
              {inclusions.length > 0 && (
                <div className="rounded-2xl border border-border bg-surface p-6">
                  <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-ink">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    Inclusions
                  </h2>
                  <ul className="space-y-2.5">
                    {inclusions.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-muted">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {exclusions.length > 0 && (
                <div className="rounded-2xl border border-border bg-surface p-6">
                  <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-ink">
                    <XCircle className="h-5 w-5 text-red-500" />
                    Exclusions
                  </h2>
                  <ul className="space-y-2.5">
                    {exclusions.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-ink-muted">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {packingItems.length > 0 && (
            <section className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-ink">
                <Backpack className="h-5 w-5 text-primary" />
                Essential Gear Checklist
              </h2>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {packingItems.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2.5 text-sm text-ink-muted">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {galleryImages.length > 1 && (
            <section aria-labelledby="gallery-heading">
              <h2 id="gallery-heading" className="mb-4 flex items-center gap-2 font-display text-2xl font-bold text-ink">
                <ImageIcon className="h-5 w-5 text-primary" />
                Trail &amp; Camp Gallery
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {galleryImages.map((img, idx) => (
                  <div
                    key={`${idx}-${img.slice(0, 24)}`}
                    className={`relative overflow-hidden rounded-xl bg-surface-muted ${
                      idx === 0 ? 'col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${name} trail view ${idx + 1}`}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      sizes={idx === 0 ? '(max-width: 1024px) 100vw, 66vw' : '(max-width: 640px) 50vw, 33vw'}
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {faqs.length > 0 && (
            <section aria-labelledby="trek-faq-heading">
              <h2 id="trek-faq-heading" className="mb-4 flex items-center gap-2 font-display text-2xl font-bold text-ink">
                <HelpCircle className="h-5 w-5 text-primary" />
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className="group rounded-xl border border-border bg-surface open:border-primary/40"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                      <span>{faq.question}</span>
                      <span className="text-lg text-primary transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="border-t border-border px-5 py-4 text-sm leading-7 text-ink-muted">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Sticky Sidebar Actions */}
        <aside className="lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-24">
            <TrekDetailActions
              trek={jsonLdTrek}
              unitPriceInr={unitPriceInr}
              durationDays={durationDays}
              departures={departures}
            />

            <div className="rounded-2xl border border-border bg-surface p-6">
              <h3 className="font-display text-base font-bold text-ink">Need a Custom Departure?</h3>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                Organize a private batch for your family, friends, school, or corporate team.
              </p>
              <Link
                href={`/tours/customized?trek=${encodeURIComponent(slug)}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
              >
                Request Custom Dates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
