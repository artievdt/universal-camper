'use client';

import Link from 'next/link';
import { useInfiniteQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { InfiniteScrollSentinel } from '@/components/common/InfiniteScrollSentinel';
import { PageBanner } from '@/components/common/PageBanner';
import { PageLoader } from '@/components/common/PageLoader';
import { TrekCard } from '@/components/treks/TrekCard';
import { capitalizeLabel } from '@/lib/helper';
import { fetchFilteredTreks } from '@/lib/services/trek.service';
import type { Trek } from '@/types/domain';

interface TrekCategoryClientProps {
  type: string;
  value: string;
}

const PAGE_LIMIT = 12;
const DEFAULT_BANNER_IMAGE = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

function formatTypeLabel(type: string): string {
  const lower = type.toLowerCase();
  if (lower === 'grade' || lower === 'difficulty') return 'Difficulty';
  return capitalizeLabel(lower);
}

/**
 * Maps category route params to live API filter params.
 * Both /treks/category/difficulty/* and /treks/category/grade/* send `grade` to the backend.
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
  const filters = useMemo(() => getCategoryFilters(type, value), [type, value]);
  const displayType = formatTypeLabel(type);
  const displayValue = capitalizeLabel(decodeURIComponent(value));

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
      fetchFilteredTreks({ ...filters, page: pageParam, limit: PAGE_LIMIT }, signal),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    staleTime: 60 * 1000,
  });

  const treks = useMemo(() => {
    const all = data?.pages.flatMap((p) => p.treks) ?? [];
    const unique = new Map<string, Trek>();
    all.forEach((trek) => unique.set(trek._id, trek));
    return Array.from(unique.values());
  }, [data]);

  const totalTreks = data?.pages[0]?.total ?? 0;

  return (
    <>
      <PageBanner
        eyebrow={`Browse by ${displayType}`}
        title={`${displayValue} Treks`}
        subtitle={`Explore guided Himalayan treks matched for ${displayValue.toLowerCase()} ${displayType.toLowerCase()}.`}
        image={DEFAULT_BANNER_IMAGE}
        imageAlt={`${displayValue} Himalayan Treks`}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Treks', href: '/treks' },
          { name: `${displayValue} Treks`, href: `/treks/category/${type}/${value}` },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Available Treks</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {isLoading
                ? 'Loading treks...'
                : isFetching && !isFetchingNextPage
                  ? 'Updating treks...'
                  : `Showing ${treks.length}${totalTreks > 0 ? ` of ${totalTreks}` : ''} trek${totalTreks === 1 ? '' : 's'}`}
            </p>
          </div>

          <Link
            href="/treks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View All Treks
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <PageLoader showSkeleton skeletonCount={6} skeletonColumns={3} />
        ) : isError && !isFetchNextPageError ? (
          <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
            <h2 className="font-display text-xl font-bold text-ink">Unable to Load Treks</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Something went wrong while loading this category.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {isFetching ? 'Retrying...' : 'Try Again'}
            </button>
          </div>
        ) : treks.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {treks.map((trek) => (
                <TrekCard key={trek._id} trek={trek} />
              ))}
            </div>

            <InfiniteScrollSentinel
              hasNextPage={Boolean(hasNextPage)}
              isFetchingNextPage={isFetchingNextPage}
              isError={isFetchNextPageError}
              onLoadMore={() => void fetchNextPage()}
              loadedCount={treks.length}
              label="treks"
            />
          </>
        ) : (
          <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
            <h2 className="font-display text-xl font-bold text-ink">No Treks Found</h2>
            <p className="mt-2 text-sm text-ink-muted">
              No active treks are currently listed under {displayValue} {displayType.toLowerCase()}.
            </p>
            <Link
              href="/treks"
              className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Browse All Treks
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
