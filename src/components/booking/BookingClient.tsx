'use client';

import { useInfiniteQuery, useQuery, type InfiniteData } from '@tanstack/react-query';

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
} from '@/lib/options';

import {
  fetchFilteredTreks,
  fetchTrekLocations,
  type PaginatedTreksResponse,
} from '@/lib/services/trek.service';

import { TrekSort } from '@/lib/enums';

import type { Trek } from '@/types/domain';

import { capitalizeOptions } from '@/lib/helper';

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const PAGE_LIMIT = 12;

interface TrekCatalogClientProps {
  initialTreks: Trek[];
}

interface FilterSection {
  id: string;
  title: string;
  icon: typeof MapPin;
  value: string;
  options: { label: string; value: string }[];
  placeholder: string;
  label: string;
  onChange: (value: string) => void;
}

interface FilterSidebarProps {
  mobile?: boolean;
  q: string;
  setQ: (value: string) => void;
  onSearch: () => void;
  onClearSearch: () => void;
  sort: TrekSort;
  setSort: (value: TrekSort) => void;
  activeCount: number;
  filterSections: FilterSection[];
  resetFilters: () => void;
  onClose?: () => void;
}

/* -------------------------------------------------------------------------- */
/* Filter Sidebar                                                             */
/* -------------------------------------------------------------------------- */

function FilterSidebar({
  mobile = false,
  q,
  setQ,
  onSearch,
  onClearSearch,
  sort,
  setSort,
  activeCount,
  filterSections,
  resetFilters,
  onClose,
}: FilterSidebarProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Sidebar Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-lg font-bold text-ink">Filters</h2>

          <p className="mt-0.5 text-xs text-ink-muted">Find your perfect trek</p>
        </div>

        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
              {activeCount} Active
            </span>
          )}

          {mobile && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-ink-muted transition hover:bg-canvas hover:text-ink"
              aria-label="Close filters"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 custom-scrollbar">
        {/* Search */}
        <div className="mb-5">
          <label className="mb-2 block text-sm font-semibold text-ink">Search Treks</label>

          <div className="relative rounded-xl border border-border bg-canvas/75 p-1.5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearch();
              }}
            >
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search trek name, summit, or basecamp..."
                className="h-10 w-full rounded-lg bg-transparent pl-10 pr-24 text-sm text-ink placeholder:text-ink-muted transition focus:bg-surface focus:outline-none"
              />

              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Search
              </button>
            </form>

            {q && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={onClearSearch}
                className="absolute right-[76px] top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted transition hover:bg-border/60 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Sort */}
        <div className="mb-5">
          <label className="mb-2 block text-sm font-semibold text-ink">Sort By</label>

          <CommonDropdown
            ariaLabel="Sort treks"
            placeholder="Featured"
            options={capitalizeOptions(TREK_SORT_OPTIONS)}
            value={sort}
            onChange={(value) => setSort((value as TrekSort) || TrekSort.FEATURED)}
            clearable={false}
          />
        </div>

        <div className="mb-3 border-t border-border" />

        {/* Filters */}
        <div>
          <div className="mb-3">
            <h3 className="text-lg font-bold text-ink">Filter By</h3>
          </div>

          <div className="divide-y divide-border">
            {filterSections.map((section) => {
              const Icon = section.icon;

              return (
                <div key={section.id} className="py-3.5">
                  <div className="mb-3 flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-primary" />

                    <span className="text-sm font-semibold text-ink">{section.title}</span>

                    {section.value && <span className="h-2 w-2 rounded-full bg-primary" />}
                  </div>

                  <CommonDropdown
                    ariaLabel={section.label}
                    placeholder={section.placeholder}
                    options={section.options}
                    value={section.value}
                    onChange={section.onChange}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-border bg-surface p-4">
        <button
          type="button"
          onClick={resetFilters}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-semibold text-ink transition hover:border-primary hover:bg-primary/5 hover:text-primary"
        >
          <RotateCcw className="h-4 w-4" />
          Reset All Filters
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Booking Client                                                             */
/* -------------------------------------------------------------------------- */

export function BookingClient({ initialTreks }: TrekCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  /* ------------------------------------------------------------------------ */
  /* Filter State                                                             */
  /* ------------------------------------------------------------------------ */

  const initialSearch = searchParams.get('q') ?? '';

  const [q, setQ] = useState(initialSearch);
  const [appliedQ, setAppliedQ] = useState(initialSearch);

  const [month, setMonth] = useState(searchParams.get('month') ?? '');

  const [season, setSeason] = useState(searchParams.get('season') ?? '');

  const [location, setLocation] = useState(searchParams.get('location') ?? '');

  const [grade, setGrade] = useState(searchParams.get('grade') ?? '');

  const [duration, setDuration] = useState(searchParams.get('duration') ?? '');

  const [sort, setSort] = useState<TrekSort>(
    (searchParams.get('sort') as TrekSort) || TrekSort.FEATURED
  );

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  /* ------------------------------------------------------------------------ */
  /* Dynamic Location Options                                                 */
  /* ------------------------------------------------------------------------ */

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

  /* ------------------------------------------------------------------------ */
  /* Dropdown Options                                                         */
  /* ------------------------------------------------------------------------ */

  const dropdownOptions = useMemo(
    () => ({
      locations: capitalizeOptions(locationOptions),
      months: capitalizeOptions(TREK_MONTH_OPTIONS),
      seasons: capitalizeOptions(TREK_SEASON_OPTIONS),
      grades: capitalizeOptions(TREK_GRADE_OPTIONS),
      durations: capitalizeOptions(TREK_DURATION_OPTIONS),
      sorts: capitalizeOptions(TREK_SORT_OPTIONS),
    }),
    [locationOptions]
  );

  /* ------------------------------------------------------------------------ */
  /* Search Handlers                                                          */
  /* ------------------------------------------------------------------------ */

  const handleSearch = () => {
    setAppliedQ(q.trim());
    setMobileFiltersOpen(false);
  };

  const handleClearSearch = () => {
    setQ('');
    setAppliedQ('');
  };

  /* ------------------------------------------------------------------------ */
  /* Query String                                                             */
  /* ------------------------------------------------------------------------ */

  const queryString = useMemo(() => {
    const params = new URLSearchParams();

    if (appliedQ.trim()) {
      params.set('q', appliedQ.trim());
    }

    if (month) {
      params.set('month', month);
    }

    if (season) {
      params.set('season', season);
    }

    if (location) {
      params.set('location', location);
    }

    if (grade) {
      params.set('grade', grade);
    }

    if (duration) {
      params.set('duration', duration);
    }

    if (sort && sort !== TrekSort.FEATURED) {
      params.set('sort', sort);
    }

    return params.toString();
  }, [appliedQ, month, season, location, grade, duration, sort]);

  /* ------------------------------------------------------------------------ */
  /* URL Sync                                                                 */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const currentSearch = searchParams.toString();

    const nextUrl = queryString ? `/booking?${queryString}` : '/booking';

    const currentUrl = currentSearch ? `/booking?${currentSearch}` : '/booking';

    if (nextUrl !== currentUrl) {
      router.replace(nextUrl, { scroll: false });
    }
  }, [queryString, router, searchParams]);

  /* ------------------------------------------------------------------------ */
  /* API - Infinite Trek Listing                                              */
  /* ------------------------------------------------------------------------ */

  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    isError,
    refetch,
  } = useInfiniteQuery<
    PaginatedTreksResponse,
    Error,
    InfiniteData<PaginatedTreksResponse, number>,
    readonly ['booking-treks', string],
    number
  >({
    queryKey: ['booking-treks', queryString] as const,

    initialPageParam: 1,

    queryFn: ({ pageParam, signal }) =>
      fetchFilteredTreks(
        {
          page: pageParam,
          limit: PAGE_LIMIT,
          q: appliedQ,
          month,
          season,
          location,
          grade,
          duration,
          sort,
        },
        signal
      ),

    getNextPageParam: (lastPage) => {
      return lastPage.hasNextPage ? lastPage.page + 1 : undefined;
    },

    staleTime: 60 * 1000,
  });

  /* ------------------------------------------------------------------------ */
  /* Flatten Pages                                                            */
  /* ------------------------------------------------------------------------ */

  const treks = useMemo(() => {
    const allTreks = data?.pages.flatMap((page) => page.treks) ?? initialTreks;

    return Array.from(new Map(allTreks.map((trek) => [trek._id, trek])).values());
  }, [data?.pages, initialTreks]);

  const totalTreks = data?.pages[0]?.total ?? treks.length;

  /* ------------------------------------------------------------------------ */
  /* Infinite Scroll                                                          */
  /* ------------------------------------------------------------------------ */

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];

      if (target?.isIntersecting && hasNextPage && !isFetchingNextPage) {
        void fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  useEffect(() => {
    const element = loadMoreRef.current;

    if (!element || !hasNextPage) {
      return;
    }

    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '300px',
      threshold: 0,
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [handleObserver, hasNextPage]);

  /* ------------------------------------------------------------------------ */
  /* Reset Filters                                                            */
  /* ------------------------------------------------------------------------ */

  const resetFilters = () => {
    setQ('');
    setAppliedQ('');
    setMonth('');
    setSeason('');
    setLocation('');
    setGrade('');
    setDuration('');
    setSort(TrekSort.FEATURED);

    setMobileFiltersOpen(false);

    router.replace('/booking', { scroll: false });
  };

  /* ------------------------------------------------------------------------ */
  /* Active Filter Chips                                                      */
  /* ------------------------------------------------------------------------ */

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
      const found = dropdownOptions.locations.find((option) => option.value === location);

      chips.push({
        key: 'location',
        label: found?.label ?? location,
        clear: () => setLocation(''),
      });
    }

    if (month) {
      const found = dropdownOptions.months.find((option) => option.value === month);

      chips.push({
        key: 'month',
        label: found?.label ?? month,
        clear: () => setMonth(''),
      });
    }

    if (season) {
      const found = dropdownOptions.seasons.find((option) => option.value === season);

      chips.push({
        key: 'season',
        label: found?.label ?? season,
        clear: () => setSeason(''),
      });
    }

    if (grade) {
      const found = dropdownOptions.grades.find((option) => option.value === grade);

      chips.push({
        key: 'grade',
        label: found?.label ?? grade,
        clear: () => setGrade(''),
      });
    }

    if (duration) {
      const found = dropdownOptions.durations.find((option) => option.value === duration);

      chips.push({
        key: 'duration',
        label: found?.label ?? duration,
        clear: () => setDuration(''),
      });
    }

    return chips;
  }, [appliedQ, location, month, season, grade, duration, dropdownOptions]);

  const activeCount = activeFilters.length;

  /* ------------------------------------------------------------------------ */
  /* Filter Configuration                                                     */
  /* ------------------------------------------------------------------------ */

  const filterSections: FilterSection[] = [
    {
      id: 'location',
      title: 'Region',
      icon: MapPin,
      value: location,
      options: dropdownOptions.locations,
      placeholder: isLocationsLoading
        ? 'Loading regions...'
        : isLocationsError
          ? 'Unable to load regions'
          : 'All Regions',
      label: 'Filter by region',
      onChange: setLocation,
    },
    {
      id: 'month',
      title: 'Month',
      icon: Calendar,
      value: month,
      options: dropdownOptions.months,
      placeholder: 'All Months',
      label: 'Filter by month',
      onChange: setMonth,
    },
    {
      id: 'season',
      title: 'Season',
      icon: SunSnow,
      value: season,
      options: dropdownOptions.seasons,
      placeholder: 'All Seasons',
      label: 'Filter by season',
      onChange: setSeason,
    },
    {
      id: 'grade',
      title: 'Grade',
      icon: Gauge,
      value: grade,
      options: dropdownOptions.grades,
      placeholder: 'All Difficulties',
      label: 'Filter by grade',
      onChange: setGrade,
    },
    {
      id: 'duration',
      title: 'Duration',
      icon: Clock,
      value: duration,
      options: dropdownOptions.durations,
      placeholder: 'Any Duration',
      label: 'Filter by duration',
      onChange: setDuration,
    },
  ];

  /* ------------------------------------------------------------------------ */
  /* Sidebar Props                                                             */
  /* ------------------------------------------------------------------------ */

  const filterSidebarProps: Omit<FilterSidebarProps, 'mobile' | 'onClose'> = {
    q,
    setQ,
    onSearch: handleSearch,
    onClearSearch: handleClearSearch,
    sort,
    setSort,
    activeCount,
    filterSections,
    resetFilters,
  };

  /* ------------------------------------------------------------------------ */
  /* UI                                                                       */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Mobile Header */}
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <div>
          <h1 className="text-xl font-bold text-ink">Explore Treks</h1>

          <p className="text-xs text-ink-muted">Find your next adventure</p>
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-primary"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-white">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)] 2xl:grid-cols-[400px_minmax(0,1fr)]">
        {/* Desktop Sticky Sidebar */}
        <aside className="sticky top-24 hidden h-[calc(100vh-7rem)] min-h-0 self-start flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm lg:flex">
          <FilterSidebar {...filterSidebarProps} />
        </aside>

        {/* Mobile Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            />

            <aside className="absolute inset-y-0 left-0 flex w-[min(90%,380px)] flex-col overflow-hidden bg-surface shadow-2xl">
              <FilterSidebar
                {...filterSidebarProps}
                mobile
                onClose={() => setMobileFiltersOpen(false)}
              />
            </aside>
          </div>
        )}

        {/* Results */}
        <main className="min-w-0">
          {/* Results Header */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="hidden text-2xl font-bold text-ink lg:block">Explore Treks</h1>

              <p className="mt-1 text-sm text-ink-muted">Discover your next mountain adventure</p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold text-ink">
              <Compass
                className={`h-4 w-4 text-primary ${
                  isFetching && !isFetchingNextPage ? 'animate-spin' : ''
                }`}
              />

              {isFetching && !isFetchingNextPage ? 'Updating...' : `${totalTreks} Treks Found`}
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFilters.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {activeFilters.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary"
                >
                  {chip.label}

                  <button
                    type="button"
                    onClick={chip.clear}
                    aria-label={`Remove ${chip.label}`}
                    className="rounded-full p-0.5 hover:bg-primary/15"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Initial Loading */}
          {isLoading ? (
            <PageLoader showSkeleton skeletonCount={2} skeletonColumns={2} />
          ) : isError ? (
            <div className="rounded-xl border border-border bg-surface px-5 py-16 text-center">
              <h3 className="text-lg font-bold text-ink">Unable to load treks</h3>

              <p className="mt-2 text-sm text-ink-muted">Please try again.</p>

              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Try Again
              </button>
            </div>
          ) : treks.length > 0 ? (
            <>
              {/* Trek Grid */}
              <div
                className={`grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-2 ${
                  isFetching && !isFetchingNextPage ? 'opacity-60' : 'opacity-100'
                } transition-opacity duration-200`}
              >
                {treks.map((trek) => (
                  <TrekCard key={trek._id} trek={trek} />
                ))}
              </div>

              {/* Infinite Scroll Loader */}
              <div ref={loadMoreRef} className="flex min-h-24 items-center justify-center py-8">
                {isFetchingNextPage ? (
                  <div className="flex items-center gap-3 text-sm font-medium text-ink-muted">
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                    Loading more treks...
                  </div>
                ) : isFetchNextPageError ? (
                  <button
                    type="button"
                    onClick={() => void fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:border-primary hover:text-primary disabled:opacity-50"
                  >
                    Retry loading more
                  </button>
                ) : hasNextPage ? (
                  <span className="text-xs text-ink-muted">Scroll to explore more treks</span>
                ) : (
                  <span className="text-sm text-ink-muted">
                    You&apos;ve explored all {treks.length} treks.
                  </span>
                )}
              </div>
            </>
          ) : (
            /* Empty State */
            <div className="rounded-xl border border-border bg-surface px-5 py-16 text-center">
              <Compass className="mx-auto h-10 w-10 text-ink-muted" />

              <h3 className="mt-4 text-lg font-bold text-ink">No treks found</h3>

              <p className="mt-2 text-sm text-ink-muted">
                Try changing your search or filters to explore more treks.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
