'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { Compass, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CommonDropdown } from '@/components/common/CommonDropdown';
import { InfiniteScrollSentinel } from '@/components/common/InfiniteScrollSentinel';
import { PageLoader } from '@/components/common/PageLoader';
import { TrekCard } from '@/components/treks/TrekCard';
import { TrekFilterPanel, type TrekFilterValues } from '@/components/treks/TrekFilterPanel';
import { TrekSort } from '@/lib/enums';
import {
  TREK_DURATION_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_MONTH_OPTIONS,
  TREK_SEASON_OPTIONS,
  TREK_SORT_OPTIONS,
  formatOptionLabel,
} from '@/lib/options';
import { fetchFilteredTreks, fetchTrekLocations } from '@/lib/services/trek.service';
import type { Trek } from '@/types/domain';

const PAGE_LIMIT = 12;

export function TrekCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get('q') ?? searchParams.get('search') ?? '';

  const [values, setValues] = useState<TrekFilterValues>({
    q: initialQuery,
    month: searchParams.get('month') ?? '',
    season: searchParams.get('season') ?? '',
    location: searchParams.get('location') ?? '',
    grade: searchParams.get('grade') ?? searchParams.get('difficulty') ?? '',
    duration: searchParams.get('duration') ?? '',
    sort: (searchParams.get('sort') as TrekSort) || TrekSort.FEATURED,
  });
  const [appliedQ, setAppliedQ] = useState(initialQuery);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: locationOptions = [], isLoading: isLocationsLoading } = useQuery({
    queryKey: ['trek-locations'],
    queryFn: ({ signal }) => fetchTrekLocations(signal),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (appliedQ.trim()) params.set('q', appliedQ.trim());
    if (values.month) params.set('month', values.month);
    if (values.season) params.set('season', values.season);
    if (values.location) params.set('location', values.location);
    if (values.grade) params.set('grade', values.grade);
    if (values.duration) params.set('duration', values.duration);
    if (values.sort && values.sort !== TrekSort.FEATURED) params.set('sort', values.sort);
    return params.toString();
  }, [appliedQ, values.month, values.season, values.location, values.grade, values.duration, values.sort]);

  const currentSearch = searchParams.toString();

  useEffect(() => {
    if (queryString !== currentSearch) {
      router.replace(queryString ? `/treks?${queryString}` : '/treks', { scroll: false });
    }
  }, [queryString, currentSearch, router]);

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
    queryKey: ['treks-catalog', queryString],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetchFilteredTreks(
        {
          q: appliedQ,
          month: values.month,
          season: values.season,
          location: values.location,
          grade: values.grade,
          duration: values.duration,
          sort: values.sort,
          page: pageParam,
          limit: PAGE_LIMIT,
        },
        signal
      ),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const treks = useMemo(() => {
    const all = data?.pages.flatMap((p) => p.treks) ?? [];
    const unique = new Map<string, Trek>();
    all.forEach((trek) => unique.set(trek._id, trek));
    return Array.from(unique.values());
  }, [data]);

  const totalTreks = data?.pages[0]?.total ?? 0;

  const handleFieldChange = useCallback(
    <K extends keyof TrekFilterValues>(key: K, value: TrekFilterValues[K]) => {
      setValues((prev) => ({ ...prev, [key]: value }));
      if (key === 'q' && value === '') {
        setAppliedQ('');
      }
    },
    []
  );

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setAppliedQ(values.q.trim());
    },
    [values.q]
  );

  const resetFilters = useCallback(() => {
    setValues({
      q: '',
      month: '',
      season: '',
      location: '',
      grade: '',
      duration: '',
      sort: TrekSort.FEATURED,
    });
    setAppliedQ('');
  }, []);

  const activeFilters = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (appliedQ.trim()) {
      chips.push({
        key: 'q',
        label: `“${appliedQ.trim()}”`,
        clear: () => {
          setValues((prev) => ({ ...prev, q: '' }));
          setAppliedQ('');
        },
      });
    }
    if (values.location) {
      const found = locationOptions.find((o) => o.value === values.location);
      chips.push({
        key: 'location',
        label: found?.label ?? formatOptionLabel(values.location),
        clear: () => handleFieldChange('location', ''),
      });
    }
    if (values.month) {
      const found = TREK_MONTH_OPTIONS.find((o) => o.value === values.month);
      chips.push({
        key: 'month',
        label: found?.label ?? formatOptionLabel(values.month),
        clear: () => handleFieldChange('month', ''),
      });
    }
    if (values.season) {
      const found = TREK_SEASON_OPTIONS.find((o) => o.value === values.season);
      chips.push({
        key: 'season',
        label: found?.label ?? formatOptionLabel(values.season),
        clear: () => handleFieldChange('season', ''),
      });
    }
    if (values.grade) {
      const found = TREK_GRADE_OPTIONS.find((o) => o.value === values.grade);
      chips.push({
        key: 'grade',
        label: `Difficulty: ${found?.label ?? formatOptionLabel(values.grade)}`,
        clear: () => handleFieldChange('grade', ''),
      });
    }
    if (values.duration) {
      const found = TREK_DURATION_OPTIONS.find((o) => o.value === values.duration);
      chips.push({
        key: 'duration',
        label: found?.label ?? formatOptionLabel(values.duration),
        clear: () => handleFieldChange('duration', ''),
      });
    }
    return chips;
  }, [appliedQ, values, locationOptions, handleFieldChange]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="hidden rounded-2xl border border-border bg-surface p-5 shadow-xs lg:block">
        <div className="flex items-center gap-4">
          <form onSubmit={handleSearchSubmit} className="relative flex flex-1 items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted" />
            <input
              type="search"
              value={values.q}
              onChange={(e) => handleFieldChange('q', e.target.value)}
              placeholder="Search treks by name, pass, or valley..."
              className="min-h-11 w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-20 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
            >
              Search
            </button>
          </form>

          <div className="w-52 shrink-0">
            <CommonDropdown
              ariaLabel="Sort treks"
              placeholder="Featured"
              options={TREK_SORT_OPTIONS}
              value={values.sort}
              onChange={(val) => handleFieldChange('sort', (val || TrekSort.FEATURED) as TrekSort)}
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-5 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Region
            </label>
            <CommonDropdown
              ariaLabel="Filter by region"
              placeholder={isLocationsLoading ? 'Loading regions...' : 'All Regions'}
              options={locationOptions}
              value={values.location}
              onChange={(val) => handleFieldChange('location', val)}
              clearable
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Month
            </label>
            <CommonDropdown
              ariaLabel="Filter by month"
              placeholder="All Months"
              options={TREK_MONTH_OPTIONS}
              value={values.month}
              onChange={(val) => handleFieldChange('month', val)}
              clearable
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Season
            </label>
            <CommonDropdown
              ariaLabel="Filter by season"
              placeholder="All Seasons"
              options={TREK_SEASON_OPTIONS}
              value={values.season}
              onChange={(val) => handleFieldChange('season', val)}
              clearable
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Difficulty
            </label>
            <CommonDropdown
              ariaLabel="Filter by difficulty"
              placeholder="All Difficulty Levels"
              options={TREK_GRADE_OPTIONS}
              value={values.grade}
              onChange={(val) => handleFieldChange('grade', val)}
              clearable
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Duration
            </label>
            <CommonDropdown
              ariaLabel="Filter by duration"
              placeholder="Any Duration"
              options={TREK_DURATION_OPTIONS}
              value={values.duration}
              onChange={(val) => handleFieldChange('duration', val)}
              clearable
            />
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter treks"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col shadow-2xl">
            <TrekFilterPanel
              values={values}
              locationOptions={locationOptions}
              isLocationsLoading={isLocationsLoading}
              onSearchSubmit={handleSearchSubmit}
              onChange={handleFieldChange}
              onReset={resetFilters}
              activeCount={activeFilters.length}
              mobile
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2 text-sm text-ink-muted">
          <Compass
            className={`h-4 w-4 text-primary ${isFetching && !isFetchingNextPage ? 'animate-spin' : ''}`}
          />
          <span>
            {isLoading
              ? 'Loading treks...'
              : isFetching && !isFetchingNextPage
                ? 'Updating results...'
                : `Showing ${treks.length}${totalTreks > 0 ? ` of ${totalTreks}` : ''} treks`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeFilters.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-primary lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            <span>Filters{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}</span>
          </button>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeFilters.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink transition hover:border-primary hover:text-primary"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="mt-8">
          <PageLoader showSkeleton skeletonCount={6} skeletonColumns={3} />
        </div>
      ) : isError && !isFetchNextPageError ? (
        <div className="mt-10 rounded-2xl border border-border bg-surface p-12 text-center">
          <h3 className="font-display text-lg font-bold text-ink">Unable to load treks</h3>
          <p className="mt-2 text-sm text-ink-muted">
            Please check your connection and try loading the catalog again.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Try Again
          </button>
        </div>
      ) : treks.length > 0 ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="mt-10 rounded-2xl border border-border bg-surface p-12 text-center">
          <h3 className="font-display text-lg font-bold text-ink">
            No treks matched those filters
          </h3>
          <p className="mt-2 text-sm text-ink-muted">
            Try clearing a month, region, or difficulty filter to see more Himalayan routes.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Show All Treks
          </button>
        </div>
      )}
    </div>
  );
}
