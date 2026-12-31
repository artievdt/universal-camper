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

import { PageBanner } from '@/components/common/PageBanner';
import { formatInr } from '@/lib/pricing';
import { fetchTrekById } from '@/lib/services/trek.service';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

type AnyRecord = Record<string, any>;

function unwrapResponse(response: any): AnyRecord | null {
  let result = response;

  for (let i = 0; i < 4; i++) {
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
    const value = obj[key];

    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      !(Array.isArray(value) && value.length === 0)
    ) {
      return value;
    }
  }

  return undefined;
}

function getText(value: any): string {
  if (value === null || value === undefined) return '';

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value).trim();
  }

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

function getImageSrc(value: any): string {
  if (!value) return '';

  let src = '';

  if (typeof value === 'string') {
    src = value.trim();
  } else {
    src = getText(
      value.url ??
        value.imageUrl ??
        value.src ??
        value.path ??
        value.thumbnail ??
        value.image ??
        value.fileUrl
    );
  }

  if (!src) return '';

  const dataIndex = src.indexOf('data:image/');

  if (dataIndex >= 0) {
    return src.substring(dataIndex);
  }

  if (src.startsWith('/9j/') || src.startsWith('iVBOR') || src.startsWith('R0lGOD')) {
    const mime = src.startsWith('/9j/')
      ? 'image/jpeg'
      : src.startsWith('iVBOR')
        ? 'image/png'
        : 'image/gif';

    return `data:${mime};base64,${src}`;
  }

  return src;
}

function getImageList(trek: AnyRecord): string[] {
  const gallery = getArray(getValue(trek, ['galleryImages', 'gallery', 'images', 'photos']));

  const thumbnail = getImageSrc(
    getValue(trek, ['thumbnail', 'thumbnailUrl', 'coverImage', 'image'])
  );

  const banner = getImageSrc(getValue(trek, ['heroImage', 'bannerImage', 'banner']));

  return [...new Set([thumbnail, banner, ...gallery.map(getImageSrc)].filter(Boolean))];
}

function getListItems(value: any): string[] {
  return getArray(value)
    .map((item) => getText(item))
    .filter(Boolean);
}

function getFaqs(trek: AnyRecord): AnyRecord[] {
  return getArray(getValue(trek, ['faqs', 'faq', 'faqIds', 'frequentlyAskedQuestions'])).filter(
    (faq) => {
      if (!faq || typeof faq !== 'object') return false;

      return Boolean(
        getText(faq.question ?? faq.que ?? faq.title) &&
        getText(faq.answer ?? faq.description ?? faq.content)
      );
    }
  );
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

function getDuration(trek: AnyRecord): string {
  const value = getValue(trek, ['duration', 'durationDays', 'totalDays', 'days']);

  if (typeof value === 'number') return `${value} Days`;

  return getText(value);
}

function getPriceText(value: any): string {
  const amount = Number(value);

  return Number.isFinite(amount) ? formatInr(amount) : '';
}

function SectionTitle({
  eyebrow,
  title,
  description,
  icon: Icon,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: any;
}) {
  return (
    <div className="mb-5">
      {eyebrow && (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
      )}

      <div className="flex items-center gap-2.5">
        {Icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        )}

        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
      </div>

      {description && <p className="mt-2 text-sm leading-7 text-ink-muted">{description}</p>}
    </div>
  );
}

function BulletList({
  items,
  type = 'check',
}: {
  items: string[];
  type?: 'check' | 'cross' | 'normal';
}) {
  if (!items.length) return null;

  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-start gap-3 text-sm leading-6 text-ink-muted"
        >
          {type === 'check' && <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />}

          {type === 'cross' && <XCircle className="mt-1 h-4 w-4 shrink-0 text-red-500" />}

          {type === 'normal' && (
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          )}

          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ItineraryCard({ day, index }: { day: AnyRecord; index: number }) {
  const dayNumber = getText(day.day ?? day.dayNumber ?? day.sequence ?? day.order);

  const title = getText(day.title ?? day.dayTitle ?? day.name ?? day.heading);

  const description = getText(day.summary ?? day.description ?? day.details ?? day.content);

  const altitude = getText(day.altitudeFt ?? day.altitude ?? day.elevation ?? day.maxAltitude);

  const distance = getText(day.distance ?? day.distanceKm ?? day.trekDistance);

  const duration = getText(day.duration ?? day.time ?? day.travelTime);

  return (
    <div className="group relative rounded-2xl border border-border bg-surface p-5 transition-all duration-300 hover:border-primary/40 hover:shadow-lg sm:p-6">
      <div className="absolute bottom-0 left-[29px] top-14 hidden w-px bg-border sm:block" />

      <div className="flex gap-4">
        <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-sm">
          {dayNumber || index + 1}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                Day {dayNumber || index + 1}
              </p>

              {title && <h3 className="mt-1 text-base font-bold text-ink">{title}</h3>}
            </div>

            <div className="flex flex-wrap gap-2">
              {altitude && (
                <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                  <Mountain className="mr-1 inline h-3 w-3" />
                  {altitude}
                </span>
              )}

              {distance && (
                <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-ink-muted">
                  <Route className="mr-1 inline h-3 w-3" />
                  {distance}
                </span>
              )}

              {duration && (
                <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-ink-muted">
                  <Clock className="mr-1 inline h-3 w-3" />
                  {duration}
                </span>
              )}
            </div>
          </div>

          {description && (
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Gallery({ images, trekName }: { images: string[]; trekName: string }) {
  if (!images.length) return null;

  return (
    <section>
      <SectionTitle
        eyebrow="Visual journey"
        title="Trail & Camp Gallery"
        description="Explore the landscapes, camps and memorable views of this trek."
        icon={ImageIcon}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, index) => (
          <div
            key={`${index}-${image.slice(0, 30)}`}
            className={`group relative overflow-hidden rounded-2xl bg-surface-muted ${
              index === 0 ? 'col-span-2 aspect-[16/9] sm:row-span-2 sm:aspect-auto' : 'aspect-[4/3]'
            }`}
          >
            <img
              src={image}
              alt={`${trekName} gallery image ${index + 1}`}
              loading={index === 0 ? 'eager' : 'lazy'}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function FaqSection({ faqs }: { faqs: AnyRecord[] }) {
  if (!faqs.length) return null;

  return (
    <section>
      <SectionTitle
        eyebrow="Need to know"
        title="Frequently Asked Questions"
        description="Everything you need to know before planning your trek."
        icon={HelpCircle}
      />

      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const question = getText(faq.question ?? faq.que ?? faq.title);

          const answer = getText(faq.answer ?? faq.description ?? faq.content);

          return (
            <details
              key={`${question}-${index}`}
              className="group rounded-2xl border border-border bg-surface transition-all open:border-primary/30 open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span className="text-sm leading-6">{question}</span>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-open:rotate-45">
                  <span className="text-xl leading-none">+</span>
                </span>
              </summary>

              <div className="border-t border-border px-5 py-4">
                <p className="whitespace-pre-line text-sm leading-7 text-ink-muted">{answer}</p>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;

  const trekId = Object.keys(query).find((key) => /^[a-f\d]{24}$/i.test(key));

  if (!trekId) {
    return { title: 'Trek Details | Universal Camper' };
  }

  try {
    const response = await fetchTrekById(trekId);
    const trek = unwrapResponse(response);

    return {
      title: `${getText(trek?.name) || slug} | Universal Camper`,
      description: getText(trek?.shortDescription ?? trek?.longDescription),
    };
  } catch {
    return { title: 'Trek Details | Universal Camper' };
  }
}

export default async function TrekDetailsPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;

  // Extract MongoDB ID from URL query key:
  // /treks/brahmatal-trek?6b33962709dbb2db06dec974
  const trekId = Object.keys(query).find((key) => /^[a-f\d]{24}$/i.test(key));

  if (!trekId) {
    notFound();
  }

  let trek: AnyRecord | null = null;

  try {
    const response = await fetchTrekById(trekId);
    trek = unwrapResponse(response);
  } catch (error) {
    console.error('Trek details API error:', error);
  }

  if (!trek) {
    notFound();
  }

  const name = getText(trek.name) || slug;

  const region = getText(trek.state?.name ?? trek.region ?? trek.location ?? trek.destination);

  const difficulty = getText(trek.grade ?? trek.difficulty ?? trek.difficultyLevel ?? trek.badge);

  const duration = getDuration(trek);

  const altitude = getText(
    trek.maxAltitudeLabel ?? trek.maxAltitude ?? trek.altitude ?? trek.highestAltitude
  );

  const shortDescription = getText(trek.shortDescription ?? trek.tagline ?? trek.subtitle);

  const overview = getText(trek.longDescription ?? trek.overview ?? trek.description);

  const fitnessRequirement = getText(trek.fitnessRequirement ?? trek.fitness ?? trek.fitnessLevel);

  const bestMonths = getText(trek.bestMonths ?? trek.bestTime ?? trek.season ?? trek.months);

  const baseCamp = getText(trek.baseCamp ?? trek.basecamp ?? trek.startingPoint);

  const pickupPoint = getText(trek.pickupPoint ?? trek.pickupLocation ?? trek.pickup);

  const price = getValue(trek, [
    'startingPriceInr',
    'price',
    'startingPrice',
    'discountedPrice',
    'basePrice',
    'amount',
  ]);

  const highlights = getListItems(trek.highlights ?? trek.keyHighlights);

  const inclusions = getListItems(trek.inclusions ?? trek.inclusion ?? trek.included);

  const exclusions = getListItems(trek.exclusions ?? trek.exclusion ?? trek.notIncluded);

  const packingItems = getListItems(
    trek.thingsToCarry ?? trek.packingEssentials ?? trek.packingList ?? trek.essentials
  );

  const itinerary = getItinerary(trek);
  const faqs = getFaqs(trek);
  const galleryImages = getImageList(trek);

  const bannerImage = getImageSrc(
    trek.thumbnail ??
      trek.thumbnailUrl ??
      trek.heroImage ??
      trek.bannerImage ??
      trek.banner ??
      trek.coverImage
  );

  const facts = [
    { label: 'Duration', value: duration, icon: Clock },
    { label: 'Max Altitude', value: altitude, icon: Mountain },
    { label: 'Difficulty', value: difficulty, icon: Gauge },
    { label: 'Best Months', value: bestMonths, icon: Calendar },
    { label: 'Base Camp', value: baseCamp, icon: MapPin },
    { label: 'Pickup Point', value: pickupPoint, icon: Compass },
  ].filter((fact) => Boolean(fact.value));

  return (
    <>
      {/* Existing PageBanner component */}
      <PageBanner
        eyebrow={[region, difficulty].filter(Boolean).join(' · ')}
        title={name}
        subtitle={shortDescription}
        image={bannerImage}
        imageAlt={name}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Treks', href: '/treks' },
          { name, href: `/treks/${slug}?${trekId}` },
        ]}
      />

      {/* Quick Facts */}
      {facts.length > 0 && (
        <section className="border-b border-border bg-surface py-6">
          <div
            className={`mx-auto grid max-w-[1440px] grid-cols-2 gap-5 px-4 sm:px-6 lg:px-8 ${
              facts.length >= 6 ? 'sm:grid-cols-3 lg:grid-cols-6' : 'sm:grid-cols-3'
            }`}
          >
            {facts.map(({ label, value, icon: Icon }) => (
              <div key={label} className="min-w-0">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {label}
                </span>

                <p className="mt-2 break-words font-display text-sm font-bold text-ink sm:text-base">
                  {value}
                </p>
              </div>
            ))}

            {price !== undefined && price !== null && price !== '' && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Tariff
                </span>

                <p className="mt-2 font-display text-lg font-bold text-primary">
                  {getPriceText(price)}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
        <div className="min-w-0 space-y-12 lg:col-span-8">
          {/* Overview */}
          {(overview || highlights.length > 0) && (
            <section>
              <SectionTitle
                eyebrow="Discover the experience"
                title="Trek Overview"
                description={shortDescription}
                icon={Compass}
              />

              {overview && (
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
                  <p className="whitespace-pre-line text-sm leading-8 text-ink-muted">{overview}</p>
                </div>
              )}

              {highlights.length > 0 && (
                <div className="mt-7">
                  <h3 className="mb-4 text-base font-bold text-ink">Key Highlights</h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {highlights.map((item, index) => (
                      <div
                        key={`${item}-${index}`}
                        className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4 transition hover:border-primary/30"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                        </div>

                        <p className="text-sm leading-6 text-ink-muted">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Fitness */}
          {fitnessRequirement && (
            <section className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <ShieldAlert className="h-5 w-5 text-primary" />
                </div>

                <h2 className="text-lg font-bold text-ink">Fitness & Preparation Requirement</h2>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-ink-muted">
                {fitnessRequirement}
              </p>
            </section>
          )}

          {/* Itinerary */}
          {itinerary.length > 0 && (
            <section>
              <SectionTitle
                eyebrow="Your journey"
                title="Day-by-Day Itinerary"
                description="A detailed look at your trekking journey, day by day."
                icon={Calendar}
              />

              <div className="space-y-4">
                {itinerary.map((day, index) => (
                  <ItineraryCard
                    key={String(day._id ?? day.day ?? day.sequence ?? index)}
                    day={day}
                    index={index}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Inclusions / Exclusions */}
          {(inclusions.length > 0 || exclusions.length > 0) && (
            <section>
              <SectionTitle
                eyebrow="Your package"
                title="What's Included"
                description="Know exactly what is covered in your trek package."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                {inclusions.length > 0 && (
                  <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                      <h3 className="text-lg font-bold text-ink">Inclusions</h3>
                    </div>

                    <BulletList items={inclusions} />
                  </div>
                )}

                {exclusions.length > 0 && (
                  <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                      <XCircle className="h-5 w-5 text-red-500" />
                      <h3 className="text-lg font-bold text-ink">Exclusions</h3>
                    </div>

                    <BulletList items={exclusions} type="cross" />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Packing */}
          {packingItems.length > 0 && (
            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
              <SectionTitle
                eyebrow="Be prepared"
                title="Essential Gear Checklist"
                description="Things you should carry for a comfortable trekking experience."
                icon={Backpack}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                {packingItems.map((item, index) => (
                  <div
                    key={`${item}-${index}`}
                    className="flex items-center gap-3 rounded-xl bg-canvas p-3.5"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    <span className="text-sm text-ink-muted">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Gallery */}
          <Gallery images={galleryImages} trekName={name} />

          {/* FAQs */}
          <FaqSection faqs={faqs} />
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4">
          <div className="space-y-5 lg:sticky lg:top-28">
            {/* Booking */}
            {price !== undefined && price !== null && price !== '' && (
              <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-lg">
                <div className="bg-primary px-6 py-5 text-white">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/75">
                    Reserve This Expedition
                  </p>

                  <p className="mt-2 font-display text-3xl font-bold">{getPriceText(price)}</p>
                </div>

                <div className="p-6">
                  <Link
                    href={`/booking?trek=${encodeURIComponent(slug)}&id=${trekId}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary-hover"
                  >
                    Proceed to Booking
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}

            {/* Trek Information */}
            {(region || difficulty || duration || altitude || bestMonths) && (
              <div className="rounded-2xl border border-border bg-surface p-6">
                <h3 className="text-base font-bold text-ink">Trek Information</h3>

                <div className="mt-5 space-y-4">
                  {[
                    ['Location', region, MapPin],
                    ['Difficulty', difficulty, Gauge],
                    ['Duration', duration, Clock],
                    ['Max Altitude', altitude, Mountain],
                    ['Best Time', bestMonths, Calendar],
                  ]
                    .filter((item) => Boolean(item[1]))
                    .map(([label, value, Icon]: any) => (
                      <div key={label} className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                            {label}
                          </p>

                          <p className="mt-1 text-sm font-semibold text-ink">{value}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Custom Trek */}
            <div className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <Compass className="h-5 w-5 text-primary" />
              </div>

              <h3 className="mt-4 text-lg font-bold text-ink">Need a Custom Trek Plan?</h3>

              <p className="mt-2 text-sm leading-6 text-ink-muted">
                Plan a private departure with your preferred dates and group.
              </p>

              <Link
                href={`/tours/customized?trek=${encodeURIComponent(slug)}&id=${trekId}`}
                className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-primary px-4 py-3 text-sm font-bold text-primary transition hover:bg-primary hover:text-white"
              >
                Customize Your Trek
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
