'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchWebBanners, type WebBanner } from '@/lib/services/banner.service';
import { getImageUrl } from '@/lib/helper';

const SLIDE_INTERVAL_MS = 5200;

interface HeroCarouselProps {
  initialBanners?: WebBanner[];
}

export function HeroCarousel({ initialBanners = [] }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const { data: banners = initialBanners, isLoading } = useQuery({
    queryKey: ['web-banners'],
    queryFn: ({ signal }) => fetchWebBanners(signal),
    initialData: initialBanners.length > 0 ? initialBanners : undefined,
    staleTime: 5 * 60 * 1000,
  });

  const safeIndex = banners.length > 0 ? activeIndex % banners.length : 0;

  const handleNext = useCallback(() => {
    if (banners.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const handlePrev = useCallback(() => {
    if (banners.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(handleNext, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [handleNext, banners.length]);

  if (isLoading && banners.length === 0) {
    return (
      <section className="relative h-[540px] w-full animate-pulse bg-primary-dark sm:h-[600px] lg:h-[660px]">
        <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-36 rounded bg-white/15" />
          <div className="mt-5 h-12 max-w-2xl rounded bg-white/15" />
          <div className="mt-4 h-5 max-w-lg rounded bg-white/10" />
        </div>
      </section>
    );
  }

  const current = banners[safeIndex];
  const rawImg = current ? getImageUrl(current.image) : '';
  const hasValidImg = Boolean(current && rawImg && !failedIds[current._id]);

  const title =
    current?.name || 'Guided Himalayan Treks Across India & Nepal';
  const subtitle =
    current?.description ||
    'Safe, Leave-No-Trace mountain expeditions led by certified mountaineering leaders since 2018.';

  return (
    <section
      aria-label="Featured Himalayan Expeditions"
      className="relative h-[540px] w-full overflow-hidden bg-primary-dark text-white sm:h-[600px] lg:h-[660px]"
    >
      {/* Background Media */}
      <div className="absolute inset-0 z-0">
        {hasValidImg ? (
          <img
            key={current._id}
            src={rawImg}
            alt={title}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailedIds((prev) => ({ ...prev, [current._id]: true }))}
            className="h-full w-full object-cover object-center transition-opacity duration-700"
          />
        ) : (
          <img
            src="/images/generated/hero_himalayan_expedition_1796889133929.jpg"
            alt="Universal Camper Himalayan expedition trail"
            loading="eager"
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Measured Contrast Scrims */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/75 via-black/45 to-black/15" />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/75 via-transparent to-black/20" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-16 sm:px-6 lg:px-8">
        <div key={current?._id ?? 'default'} className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-secondary-light uppercase">
            Universal Camper · Since 2018
          </p>

          <h1 className="mt-4 text-balance font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white">
            {title}
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            {subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/treks"
              className="group inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent/90 whitespace-nowrap shrink-0"
            >
              Explore All Treks
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              href="/suggest-trek"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 whitespace-nowrap shrink-0"
            >
              Suggest Me a Trek
            </Link>
          </div>
        </div>
      </div>

      {/* Controls */}
      {banners.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:bottom-20 sm:px-6 lg:px-8">
          <div className="pointer-events-auto flex items-center gap-2">
            {banners.map((banner, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={banner._id}
                  type="button"
                  aria-label={`View banner ${idx + 1}: ${banner.name}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    active ? 'w-10 bg-accent' : 'w-4 bg-white/45 hover:bg-white/80'
                  }`}
                />
              );
            })}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous banner"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-xs transition hover:bg-primary"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next banner"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/35 text-white backdrop-blur-xs transition hover:bg-primary"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
