'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { ExternalLink, Quote, Star } from 'lucide-react';
import { InfiniteScrollSentinel } from '@/components/common/InfiniteScrollSentinel';
import { SafeImage } from '@/components/common/SafeImage';
import { getCompanyInfo } from '@/lib/config/site';
import { fetchWebTestimonials, type WebTestimonial } from '@/lib/services/testimonial.service';

interface TestimonialsSectionProps {
  initialItems?: WebTestimonial[];
  enableInfiniteScroll?: boolean;
}

export function TestimonialsSection({
  initialItems = [],
  enableInfiniteScroll = false,
}: TestimonialsSectionProps) {
  const company = getCompanyInfo();
  const limit = enableInfiniteScroll ? 6 : 3;

  const {
    data,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['web-testimonials', limit],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetchWebTestimonials({ page: pageParam, limit }, signal),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialData:
      initialItems.length > 0
        ? {
            pages: [
              {
                items: initialItems,
                total: initialItems.length,
                page: 1,
                limit,
                hasNextPage: false,
              },
            ],
            pageParams: [1],
          }
        : undefined,
    staleTime: 5 * 60 * 1000,
  });

  const testimonials = data?.pages.flatMap((p) => p.items) ?? initialItems;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Trekker Stories
          </p>
          <h2
            id="testimonials-heading"
            className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl"
          >
            Verified Experiences From the Trail
          </h2>
        </div>

        <a
          href={company.googleReviewsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Read Google Reviews
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      {isLoading && testimonials.length === 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-surface-muted" />
          ))}
        </div>
      ) : testimonials.length === 0 ? (
        <p className="mt-8 rounded-xl border border-border bg-surface p-8 text-center text-sm text-ink-muted">
          Trekker reviews are currently updating. Check back soon or explore our verified Google reviews.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => {
            const rating = Math.max(1, Math.min(5, Math.round(t.rating || 5)));
            return (
              <figure
                key={t._id}
                className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-0.5 text-accent"
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < rating ? 'fill-accent text-accent' : 'text-border'}`}
                        />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-primary/25" aria-hidden="true" />
                  </div>

                  <blockquote className="mt-4 text-sm leading-relaxed text-ink-muted">
                    “{t.review}”
                  </blockquote>
                </div>

                <figcaption className="mt-5 flex items-center gap-3 border-t border-border/70 pt-4">
                  {t.image ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-surface-muted">
                      <SafeImage
                        src={t.image}
                        alt={t.name}
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
                      {t.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{t.name}</p>
                    {t.location && (
                      <p className="truncate text-xs text-ink-muted">{t.location}</p>
                    )}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {enableInfiniteScroll && testimonials.length > 0 && (
        <InfiniteScrollSentinel
          hasNextPage={Boolean(hasNextPage)}
          isFetchingNextPage={isFetchingNextPage}
          isError={isFetchNextPageError}
          onLoadMore={() => void fetchNextPage()}
          loadedCount={testimonials.length}
          label="reviews"
        />
      )}
    </section>
  );
}
