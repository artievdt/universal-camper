'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';

import { fetchWebBanners } from '@/lib/services/banner.service';
import { getImageUrl } from '@/lib/helper';

const SLIDE_INTERVAL_MS = 4200;

function hasFileExtension(url: string): boolean {
  try {
    const pathname = new URL(url).pathname;
    return /\.[a-z0-9]{2,5}$/i.test(pathname);
  } catch {
    return /\.[a-z0-9]{2,5}(?:$|\?)/i.test(url);
  }
}

function AtmosphericParticles() {
  const particles = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    leftPct: (i * 37) % 100,
    topPct: (i * 29) % 85,
    size: (i % 4) + 3,
    duration: 5.5 + (i % 5) * 1.2,
    delay: (i % 7) * 0.45,
  }));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
      {particles.map((particle) => (
        <span
          key={particle.id}
          style={{
            left: `${particle.leftPct}%`,
            top: `${particle.topPct}%`,
            width: particle.size * 2,
            height: particle.size * 2,
            animationName: 'heroMistAnim',
            animationDuration: `${particle.duration}s`,
            animationDelay: `${particle.delay}s`,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite',
          }}
          className="absolute rounded-full bg-white/50"
        />
      ))}
    </div>
  );
}

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgFallbackIds, setImgFallbackIds] = useState<Record<string, boolean>>({});

  const {
    data: banners = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['web-banners'],
    queryFn: fetchWebBanners,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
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

  if (isLoading) {
    return (
      <section className="relative h-[540px] w-full animate-pulse bg-primary-dark sm:h-[600px] lg:h-[640px]">
        <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
          <div className="h-6 w-44 rounded bg-white/10" />
          <div className="mt-6 h-12 max-w-xl rounded bg-white/10" />
          <div className="mt-4 h-5 max-w-lg rounded bg-white/10" />
          <div className="mt-8 h-12 w-36 rounded bg-white/10" />
        </div>
      </section>
    );
  }

  if (isError || banners.length === 0) {
    return (
      <section className="flex h-[540px] w-full items-center bg-primary-dark text-white sm:h-[600px] lg:h-[640px]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/30 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-secondary-light">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            Explore with confidence
          </span>

          <h1 className="mt-5 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
            Discover Your Next Adventure
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-secondary-light sm:text-lg">
            Explore incredible trekking destinations and unforgettable experiences with Universal
            Camper.
          </p>

          <Link
            href="/treks"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-primary-hover"
          >
            Explore Treks
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    );
  }

  const current = banners[safeIndex];
  if (!current) return null;

  const imageSrc = getImageUrl(current.image);
  const useFallbackImg =
    Boolean(imgFallbackIds[current._id]) || (imageSrc ? !hasFileExtension(imageSrc) : false);

  const handleImageError = () => {
    setImgFallbackIds((prev) => ({
      ...prev,
      [current._id]: true,
    }));
  };

  return (
    <section
      aria-label="Featured Himalayan Expeditions"
      className="relative h-[540px] w-full overflow-hidden bg-primary-dark text-white sm:h-[600px] lg:h-[640px]"
    >
      <style>{`
        @keyframes heroTextSlideUp {
          0% {
            opacity: 0;
            transform: translateY(14px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes heroProgressWidth {
          0% { width: 0%; }
          100% { width: 100%; }
        }

        @keyframes heroMistAnim {
          0% {
            transform: translate3d(-10vw, 0, 0);
            opacity: 0;
          }
          25% { opacity: 0.55; }
          100% {
            transform: translate3d(115vw, 16px, 0);
            opacity: 0;
          }
        }
      `}</style>

      {/* Background Image */}
      <div key={current._id} className="absolute inset-0 z-0 overflow-hidden bg-primary-dark">
        {imageSrc && !useFallbackImg && (
          <Image
            src={imageSrc}
            alt={current.name || 'Featured Trek'}
            fill
            priority
            sizes="100vw"
            quality={85}
            className="object-cover object-center"
            onError={handleImageError}
          />
        )}

        {imageSrc && useFallbackImg && (
          <img
            src={imageSrc}
            alt={current.name || 'Featured Trek'}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Image overlays */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-primary-dark/70 via-primary-dark/40 to-primary-dark/20" />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-primary-dark/80 via-transparent to-transparent" />

      {/* Animated Particles */}
      <AtmosphericParticles />

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-12 sm:px-6 lg:px-8">
        <div key={current._id} className="max-w-2xl">
          <div
            style={{
              animationName: 'heroTextSlideUp',
              animationDuration: '0.4s',
              animationDelay: '0.05s',
              animationFillMode: 'both',
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/35 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-secondary-light backdrop-blur-xs"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            <span>Featured Expedition</span>
          </div>

          <h1
            style={{
              animationName: 'heroTextSlideUp',
              animationDuration: '0.45s',
              animationDelay: '0.12s',
              animationFillMode: 'both',
            }}
            className="mt-5 text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[52px]"
          >
            {current.name}
          </h1>

          <p
            style={{
              animationName: 'heroTextSlideUp',
              animationDuration: '0.45s',
              animationDelay: '0.18s',
              animationFillMode: 'both',
            }}
            className="mt-4 max-w-xl text-base leading-relaxed text-secondary-light sm:text-lg"
          >
            {current.description}
          </p>

          <div
            style={{
              animationName: 'heroTextSlideUp',
              animationDuration: '0.45s',
              animationDelay: '0.24s',
              animationFillMode: 'both',
            }}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="/treks"
              className="group inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-primary-hover"
            >
              Explore Treks
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      {/* Carousel Controls */}
      {banners.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-10 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="pointer-events-auto flex items-center gap-2">
            {banners.map((banner, index) => {
              const isActive = index === safeIndex;

              return (
                <button
                  key={banner._id}
                  type="button"
                  aria-label={`Show slide ${index + 1}: ${banner.name}`}
                  onClick={() => setActiveIndex(index)}
                  className={`relative h-2.5 overflow-hidden rounded-full transition-all ${
                    isActive ? 'w-12 bg-white/30' : 'w-2.5 bg-white/45 hover:bg-white/80'
                  }`}
                >
                  {isActive && (
                    <span
                      key={`${banner._id}-${safeIndex}`}
                      style={{
                        animationName: 'heroProgressWidth',
                        animationDuration: `${SLIDE_INTERVAL_MS}ms`,
                        animationTimingFunction: 'linear',
                        animationFillMode: 'forwards',
                      }}
                      className="absolute inset-y-0 left-0 rounded-full bg-accent"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-xs transition hover:scale-105 hover:bg-primary"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-xs transition hover:scale-105 hover:bg-primary"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
