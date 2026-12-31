'use client';

import Link from 'next/link';
import { useInfiniteQuery } from '@tanstack/react-query';

import { useCallback, useEffect, useMemo, useRef } from 'react';

import { PageBanner } from '@/components/common/PageBanner';
import { TrekCard } from '@/components/treks/TrekCard';
import { PageLoader } from '@/components/common/PageLoader';

import { fetchFilteredTreks } from '@/lib/services/trek.service';

import type { Trek } from '@/types/domain';

import { capitalizeLabel } from '@/lib/helper';

interface TrekCategoryClientProps {
  type: string;
  value: string;
}

const PAGE_LIMIT = 12;

const DEFAULT_BANNER_IMAGE = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

function formatTitleCase(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Map category URL to API filter.
 */
function getCategoryFilters(type: string, value: string) {
  const normalizedValue = decodeURIComponent(value).trim();

  switch (type.toLowerCase()) {
    case 'month':
      return { month: normalizedValue.toLowerCase() };

    case 'season':
      return { season: normalizedValue.toLowerCase() };

    case 'location':
      return { location: normalizedValue };

    case 'difficulty':
    case 'grade':
      return { grade: normalizedValue.toLowerCase() };

    case 'duration':
      return { duration: normalizedValue };

    default:
      return {};
  }
}

export default function TrekCategoryClient({ type, value }: TrekCategoryClientProps) {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const filters = useMemo(() => getCategoryFilters(type, value), [type, value]);

  /* =======================================================
     INFINITE CATEGORY QUERY
  ======================================================= */

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['trek-category', type, value],

    initialPageParam: 1,

    queryFn: ({ pageParam, signal }) =>
      fetchFilteredTreks(
        {
          ...filters,
          page: pageParam,
          limit: PAGE_LIMIT,
        },
        signal
      ),

    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),

    staleTime: 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  /* =======================================================
     FLATTEN AND REMOVE DUPLICATES
  ======================================================= */

  const treks = useMemo(() => {
    const allTreks = data?.pages.flatMap((page) => page.treks) ?? [];

    const uniqueTreks = new Map<string, Trek>();

    allTreks.forEach((trek) => {
      uniqueTreks.set(trek._id, trek);
    });

    return Array.from(uniqueTreks.values());
  }, [data]);

  const totalTreks = data?.pages[0]?.total ?? 0;

  /* =======================================================
     LOAD NEXT PAGE
  ======================================================= */

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  /* =======================================================
     INFINITE SCROLL OBSERVER
  ======================================================= */

  useEffect(() => {
    const element = loadMoreRef.current;

    if (
      !element ||
      !hasNextPage ||
      isFetchingNextPage ||
      isLoading ||
      isError ||
      isFetchNextPageError
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          handleLoadMore();
        }
      },
      {
        root: null,
        rootMargin: '300px',
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isLoading, isError, isFetchNextPageError, handleLoadMore]);

  /* =======================================================
     UI
  ======================================================= */

  return (
    <>
      <PageBanner
        eyebrow={`Trek Category · ${formatTitleCase(type)}`}
        title={`${capitalizeLabel(value)} Treks`}
        subtitle=""
        image={DEFAULT_BANNER_IMAGE}
        imageAlt={capitalizeLabel(value)}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Treks', href: '/treks' },
          {
            name: `${formatTitleCase(value)} Treks`,
            href: `/treks/category/${type}/${value}`,
          },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* ================= HEADER ================= */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-ink">Available Treks</h2>

            <p className="mt-1 text-sm text-ink-muted">
              {isLoading
                ? 'Loading treks...'
                : isFetching && !isFetchingNextPage
                  ? 'Updating treks...'
                  : `Showing ${treks.length} of ${totalTreks} trek${totalTreks === 1 ? '' : 's'}`}
            </p>
          </div>

          <Link href="/treks" className="text-sm font-semibold text-primary hover:underline">
            View All Treks →
          </Link>
        </div>

        {/* ================= INITIAL LOADING ================= */}

        {isLoading ? (
          <PageLoader showSkeleton skeletonCount={6} skeletonColumns={3} />
        ) : isError ? (
          /* ================= ERROR ================= */

          <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-ink">Unable to Load Treks</h2>

            <p className="mt-2 text-sm text-ink-muted">
              Something went wrong while loading the treks.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {isFetching ? 'Retrying...' : 'Try Again'}
            </button>
          </div>
        ) : treks.length > 0 ? (
          /* ================= TREK GRID ================= */

          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {treks.map((trek) => (
                <TrekCard key={trek._id} trek={trek} />
              ))}
            </div>

            {/* ================= INFINITE SCROLL ================= */}

            <div
              ref={loadMoreRef}
              className="flex min-h-20 items-center justify-center"
              aria-live="polite"
            >
              {/* NEXT PAGE LOADING SKELETON */}

              {isFetchingNextPage && (
                <div className="w-full py-8">
                  <PageLoader showSkeleton skeletonCount={3} skeletonColumns={3} />
                </div>
              )}

              {/* NEXT PAGE ERROR */}

              {isFetchNextPageError && (
                <div className="flex flex-col items-center gap-2 py-6">
                  <p className="text-sm text-ink-muted">Couldn&apos;t load more treks.</p>

                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isFetchingNextPage}
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* ALL TREKS LOADED */}

              {!hasNextPage && !isFetchingNextPage && !isFetchNextPageError && (
                <p className="py-8 text-center text-sm font-medium text-ink-muted">
                  You&apos;ve explored all treks!
                </p>
              )}
            </div>
          </>
        ) : (
          /* ================= EMPTY STATE ================= */

          <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-ink">No Treks Found</h2>

            <p className="mt-2 text-sm text-ink-muted">
              No treks are currently available for this category.
            </p>

            <Link
              href="/treks"
              className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Browse All Treks
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
