'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Calendar,
  Clock,
  Compass,
  Gauge,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  SunSnow,
  X,
} from 'lucide-react';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { TrekCard } from '@/components/treks/TrekCard';
import { CommonDropdown } from '@/components/common/CommonDropdown';
import { PageLoader } from '../common/PageLoader';

import {
  TREK_MONTH_OPTIONS,
  TREK_SEASON_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_DURATION_OPTIONS,
  TREK_SORT_OPTIONS,
  formatOptionLabel,
} from '@/lib/options';

import { TrekSort } from '@/lib/enums';

import { fetchFilteredTreks, fetchTrekLocations } from '@/lib/services/trek.service';

import type { Trek } from '@/types/domain';

const PAGE_LIMIT = 12;

export function TrekCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  /* =======================================================
     FILTER STATES
  ======================================================= */

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [appliedQ, setAppliedQ] = useState(searchParams.get('q') ?? '');

  const [month, setMonth] = useState(searchParams.get('month') ?? '');

  const [season, setSeason] = useState(searchParams.get('season') ?? '');

  const [location, setLocation] = useState(searchParams.get('location') ?? '');

  const [grade, setGrade] = useState(searchParams.get('grade') ?? '');

  const [duration, setDuration] = useState(searchParams.get('duration') ?? '');

  const [sort, setSort] = useState<TrekSort>(
    (searchParams.get('sort') as TrekSort) || TrekSort.FEATURED
  );

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  /* =======================================================
     DYNAMIC LOCATION API
     GET /api/v1/treks/locations
  ======================================================= */

  const {
    data: locationOptions = [],
    isLoading: isLocationsLoading,
    isError: isLocationsError,
  } = useQuery({
    queryKey: ['trek-locations'],
    queryFn: ({ signal }) => fetchTrekLocations(signal),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  /* =======================================================
     URL QUERY PARAMETERS
  ======================================================= */

  const queryString = useMemo(() => {
    const params = new URLSearchParams();

    if (appliedQ.trim()) {
      params.set('q', appliedQ.trim());
    }

    if (month) params.set('month', month);
    if (season) params.set('season', season);
    if (location) params.set('location', location);
    if (grade) params.set('grade', grade);
    if (duration) params.set('duration', duration);

    if (sort && sort !== TrekSort.FEATURED) {
      params.set('sort', sort);
    }

    return params.toString();
  }, [appliedQ, month, season, location, grade, duration, sort]);

  useEffect(() => {
    router.replace(queryString ? `/treks?${queryString}` : '/treks', { scroll: false });
  }, [queryString, router]);

  /* =======================================================
     INFINITE TREK QUERY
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
    queryKey: ['treks-catalog', queryString],

    initialPageParam: 1,

    queryFn: ({ pageParam, signal }) =>
      fetchFilteredTreks(
        {
          q: appliedQ,
          month,
          season,
          location,
          grade,
          duration,
          sort,
          page: pageParam,
          limit: PAGE_LIMIT,
        },
        signal
      ),

    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),

    staleTime: 60 * 1000,
  });

  /* =======================================================
     FLATTEN TREK PAGES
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

  useEffect(() => {
    const element = loadMoreRef.current;

    if (!element || !hasNextPage || isFetchingNextPage || isLoading || isError) {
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
  }, [hasNextPage, isFetchingNextPage, isLoading, isError, handleLoadMore]);

  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const resetFilters = useCallback(() => {
    setQ('');
    setAppliedQ('');
    setMonth('');
    setSeason('');
    setLocation('');
    setGrade('');
    setDuration('');
    setSort(TrekSort.FEATURED);

    router.replace('/treks', { scroll: false });
  }, [router]);

  /* =======================================================
     ACTIVE FILTER CHIPS
  ======================================================= */

  const activeFilters = useMemo(() => {
    const chips: {
      key: string;
      label: string;
      clear: () => void;
    }[] = [];

    if (appliedQ.trim()) {
      chips.push({
        key: 'q',
        label: `"${appliedQ.trim()}"`,
        clear: () => {
          setQ('');
          setAppliedQ('');
        },
      });
    }

    if (location) {
      const found = locationOptions.find((option) => option.value === location);

      chips.push({
        key: 'location',
        label: found?.label ?? formatOptionLabel(location),
        clear: () => setLocation(''),
      });
    }

    if (month) {
      const found = TREK_MONTH_OPTIONS.find((option) => option.value === month);

      chips.push({
        key: 'month',
        label: found?.label ?? formatOptionLabel(month),
        clear: () => setMonth(''),
      });
    }

    if (season) {
      const found = TREK_SEASON_OPTIONS.find((option) => option.value === season);

      chips.push({
        key: 'season',
        label: found?.label ?? formatOptionLabel(season),
        clear: () => setSeason(''),
      });
    }

    if (grade) {
      const found = TREK_GRADE_OPTIONS.find((option) => option.value === grade);

      chips.push({
        key: 'grade',
        label: found?.label ?? formatOptionLabel(grade),
        clear: () => setGrade(''),
      });
    }

    if (duration) {
      const found = TREK_DURATION_OPTIONS.find((option) => option.value === duration);

      chips.push({
        key: 'duration',
        label: found?.label ?? formatOptionLabel(duration),
        clear: () => setDuration(''),
      });
    }

    return chips;
  }, [appliedQ, location, locationOptions, month, season, grade, duration]);

  /* =======================================================
     SEARCH
  ======================================================= */

  const handleSearch = () => {
    setAppliedQ(q.trim());
  };

  const activeCount = activeFilters.length;

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* ================= FILTER CONTROLS ================= */}

      <section
        aria-label="Filter Himalayan treks"
        className="relative rounded-3xl border border-border/80 bg-gradient-to-b from-surface via-surface to-canvas/60 p-4 shadow-md sm:p-6"
      >
        <div className="pointer-events-none absolute inset-x-10 top-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {/* Search + Sort + Mobile Filters */}

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-canvas/75 p-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
            >
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search trek name, summit, or basecamp..."
                className="h-11 w-full rounded-lg bg-transparent pl-10 pr-20 text-sm text-ink placeholder:text-ink-muted transition focus:bg-surface focus:outline-none"
              />

              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                Search
              </button>
            </form>

            {q && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQ('');
                  setAppliedQ('');
                }}
                className="absolute right-[76px] top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted transition hover:bg-border/60 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="hidden h-7 w-px bg-border sm:block" />

          <div className="flex items-center gap-2">
            <div className="flex-1 sm:w-56">
              <CommonDropdown
                ariaLabel="Sort treks"
                placeholder="Sort: Featured"
                options={TREK_SORT_OPTIONS}
                value={sort}
                onChange={(value) => setSort((value as TrekSort) || TrekSort.FEATURED)}
                clearable={false}
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition lg:hidden ${
                mobileFiltersOpen || activeCount > 0
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-surface text-ink'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />

              <span>Filters</span>

              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-white">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ================= FILTER DROPDOWNS ================= */}

        <div
          className={`mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 ${
            mobileFiltersOpen ? 'grid' : 'hidden lg:grid'
          }`}
        >
          {/* Region - Dynamic API */}

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              Region
            </label>

            <CommonDropdown
              ariaLabel="Filter by region"
              placeholder={
                isLocationsLoading
                  ? 'Loading regions...'
                  : isLocationsError
                    ? 'Unable to load regions'
                    : 'All Regions'
              }
              options={locationOptions}
              value={location}
              onChange={setLocation}
              clearable
            />

            {isLocationsError && (
              <p className="px-1 text-xs text-red-500">
                Could not load regions. Please refresh the page.
              </p>
            )}
          </div>

          {/* Month */}

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              Month
            </label>

            <CommonDropdown
              ariaLabel="Filter by month"
              placeholder="All Months"
              options={TREK_MONTH_OPTIONS}
              value={month}
              onChange={setMonth}
            />
          </div>

          {/* Season */}

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <SunSnow className="h-3.5 w-3.5 text-primary" />
              Season
            </label>

            <CommonDropdown
              ariaLabel="Filter by season"
              placeholder="All Seasons"
              options={TREK_SEASON_OPTIONS}
              value={season}
              onChange={setSeason}
            />
          </div>

          {/* Grade */}

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <Gauge className="h-3.5 w-3.5 text-primary" />
              Grade
            </label>

            <CommonDropdown
              ariaLabel="Filter by grade"
              placeholder="All Grades"
              options={TREK_GRADE_OPTIONS}
              value={grade}
              onChange={setGrade}
            />
          </div>

          {/* Duration */}

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <Clock className="h-3.5 w-3.5 text-primary" />
              Duration
            </label>

            <CommonDropdown
              ariaLabel="Filter by duration"
              placeholder="Any Duration"
              options={TREK_DURATION_OPTIONS}
              value={duration}
              onChange={setDuration}
            />
          </div>
        </div>

        {/* ================= FILTER FOOTER ================= */}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-2.5 py-1 font-semibold text-ink">
              <Compass className={`h-3.5 w-3.5 text-primary ${isFetching ? 'animate-spin' : ''}`} />

              {isFetching
                ? 'Updating catalog...'
                : `Showing ${treks.length}${totalTreks > 0 ? ` of ${totalTreks}` : ''} treks`}
            </span>

            {activeFilters.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 font-medium text-primary"
              >
                <span>{chip.label}</span>

                <button
                  type="button"
                  aria-label={`Remove ${chip.label}`}
                  onClick={chip.clear}
                  className="rounded-full p-0.5 transition hover:bg-primary/20"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          {(activeCount > 0 || sort !== TrekSort.FEATURED) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold text-primary transition hover:bg-primary/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Filters
            </button>
          )}
        </div>
      </section>

      {/* ================= TREK RESULTS ================= */}

      {isLoading ? (
        <div className="mt-8">
          <PageLoader showSkeleton skeletonCount={3} skeletonColumns={3} />
        </div>
      ) : isError ? (
        <div className="mt-10 rounded-2xl border border-border bg-surface p-12 text-center">
          <h3 className="text-lg font-bold text-ink">Unable to load treks</h3>

          <p className="mt-2 text-sm text-ink-muted">Please try again.</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            Try Again
          </button>
        </div>
      ) : treks.length > 0 ? (
        <>
          {/* Trek Grid */}

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {treks.map((trek) => (
              <TrekCard key={trek._id} trek={trek} />
            ))}
          </div>

          {/* Infinite Scroll Trigger */}

          <div
            ref={loadMoreRef}
            className="flex min-h-20 items-center justify-center"
            aria-live="polite"
          >
            {isFetchingNextPage && (
              <div className="flex items-center gap-3 py-8">
                <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-primary/20 border-t-primary" />

                <span className="text-sm font-medium text-ink-muted">Loading more treks...</span>
              </div>
            )}

            {isFetchNextPageError && (
              <div className="flex flex-col items-center gap-2 py-6">
                <p className="text-sm text-ink-muted">Couldn&apos;t load more treks.</p>

                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isFetchingNextPage}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
                >
                  Retry
                </button>
              </div>
            )}

            {!hasNextPage && !isFetchingNextPage && !isFetchNextPageError && (
              <p className="py-8 text-center text-sm font-medium text-ink-muted">
                You&apos;ve explored all treks!
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="mt-10 rounded-2xl border border-border bg-surface p-12 text-center">
          <h3 className="text-lg font-bold text-ink">No treks matched those filters</h3>

          <p className="mt-2 text-sm text-ink-muted">
            Try clearing a month or grade filter to explore more routes across the Himalayas.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            Show All Treks
          </button>
        </div>
      )}
    </div>
  );
}
