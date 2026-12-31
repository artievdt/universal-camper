'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Compass,
  Filter,
  Heart,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { useAuth } from '@/components/providers/AuthProvider';
import { GlobalSearchModal } from '@/components/search/GlobalSearchModal';
import { CommonDropdown } from '@/components/common/CommonDropdown';

import { formatInr } from '@/lib/pricing';

import {
  TREK_MONTH_OPTIONS,
  TREK_SEASON_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_DURATION_OPTIONS,
} from '@/lib/options';

import {
  fetchFilteredTreks,
  fetchGlobalSearch,
  fetchTrekLocations,
  type GlobalSearchResponse,
} from '@/lib/services/trek.service';

import type { CompanyInfo, Trek, TrekBatch } from '@/types/domain';

interface HeaderProps {
  company: CompanyInfo;
  popularTreks: Trek[];
  leavingSoonBatches: TrekBatch[];
}

const TOURS_MENU_LINKS = [
  { label: 'Corporate Tours', href: '/tours/corporate' },
  { label: 'Customized Tours', href: '/tours/customized' },
  { label: 'Group Tours', href: '/tours/group' },
  { label: 'School & College Programs', href: '/tours/school-college' },
];

const LEARN_MENU_LINKS = [
  { label: 'Blogs & Trek Guides', href: '/blogs' },
  { label: 'Best Time to Visit Guides', href: '/learn/best-time-to-visit' },
  { label: 'Packing & Gear Checklist', href: '/learn/packing-checklist' },
  { label: 'Fitness & Preparation Guide', href: '/learn/fitness-guide' },
  { label: 'FAQs', href: '/learn/faqs' },
];

const ABOUT_MENU_LINKS = [
  { label: 'Our Story, Director & Team', href: '/about' },
  { label: 'Safety & Certifications', href: '/about/safety-certifications' },
  { label: 'Awards & Reviews', href: '/about/awards-reviews' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact Us', href: '/contact' },
];

export function Header({ company, leavingSoonBatches }: HeaderProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [searchOpen, setSearchOpen] = useState(false);
  const [inlineQuery, setInlineQuery] = useState('');
  const [debouncedInline, setDebouncedInline] = useState('');
  const [inlineFocused, setInlineFocused] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  const [mobileSection, setMobileSection] = useState<'treks' | 'tours' | 'learn' | 'about' | null>(
    'treks'
  );

  const [treksMenuOpen, setTreksMenuOpen] = useState(false);

  const [openDropdown, setOpenDropdown] = useState<'tours' | 'learn' | 'about' | null>(null);

  /* =======================================================
     MEGA MENU FILTER STATES
  ======================================================= */

  const [megaMonth, setMegaMonth] = useState('');
  const [megaSeason, setMegaSeason] = useState('');
  const [megaLocation, setMegaLocation] = useState('');
  const [megaGrade, setMegaGrade] = useState('');
  const [megaDuration, setMegaDuration] = useState('');

  const searchWrapperRef = useRef<HTMLDivElement>(null);

  const closeMenuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearMenuCloseTimer = () => {
    if (closeMenuTimerRef.current) {
      clearTimeout(closeMenuTimerRef.current);
      closeMenuTimerRef.current = null;
    }
  };

  const openTreksMegaMenu = () => {
    clearMenuCloseTimer();
    setTreksMenuOpen(true);
    setOpenDropdown(null);
  };

  const scheduleCloseAllMenus = () => {
    clearMenuCloseTimer();

    closeMenuTimerRef.current = setTimeout(() => {
      setTreksMenuOpen(false);
      setOpenDropdown(null);
    }, 160);
  };

  /* =======================================================
     INLINE SEARCH DEBOUNCE
  ======================================================= */

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedInline(inlineQuery.trim());
    }, 200);

    return () => clearTimeout(id);
  }, [inlineQuery]);

  /* =======================================================
     KEYBOARD SHORTCUTS
  ======================================================= */

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setTreksMenuOpen(false);
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  /* =======================================================
     CLOSE INLINE SEARCH ON OUTSIDE CLICK
  ======================================================= */

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setInlineFocused(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);

    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  /* =======================================================
     GLOBAL INLINE SEARCH API
  ======================================================= */

  const { data: inlineResults } = useQuery<GlobalSearchResponse>({
    queryKey: ['header-inline-search', debouncedInline],
    queryFn: () => fetchGlobalSearch(debouncedInline),
    enabled: inlineFocused && debouncedInline.length > 0,
  });

  /* =======================================================
     DYNAMIC REGION / LOCATION API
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
     MEGA MENU FILTER QUERY
  ======================================================= */

  const hasMegaFilter = Boolean(
    megaMonth || megaSeason || megaLocation || megaGrade || megaDuration
  );

  const {
    data: megaFilterResult,
    isFetching: isMegaFiltering,
    isError: isMegaFilterError,
  } = useQuery<{
    treks: Trek[];
    total: number;
  }>({
    queryKey: ['header-mega-filter', megaMonth, megaSeason, megaLocation, megaGrade, megaDuration],

    queryFn: ({ signal }) =>
      fetchFilteredTreks(
        {
          month: megaMonth,
          season: megaSeason,
          location: megaLocation,
          grade: megaGrade,
          duration: megaDuration,
          page: 1,
          limit: 6,
        },
        signal
      ),

    enabled: treksMenuOpen && hasMegaFilter,
    staleTime: 60 * 1000,
  });

  /* =======================================================
   OTHER POPULAR TREKS - GET ALL TREKS API
   Fetch only 5 treks
======================================================= */

  const {
    data: otherPopularTreksResult,
    isLoading: isOtherPopularTreksLoading,
    isError: isOtherPopularTreksError,
  } = useQuery<{ treks: Trek[]; total: number }>({
    queryKey: ['header-other-popular-treks'],
    queryFn: ({ signal }) =>
      fetchFilteredTreks(
        {
          page: 1,
          limit: 5,
        },
        signal
      ),
    staleTime: 5 * 60 * 1000,
  });

  const otherPopularTreks = otherPopularTreksResult?.treks?.slice(0, 5) ?? [];

  /* =======================================================
     APPLY MEGA MENU FILTERS
  ======================================================= */

  const handleApplyMegaFilters = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (megaMonth) params.set('month', megaMonth);
    if (megaSeason) params.set('season', megaSeason);
    if (megaLocation) params.set('location', megaLocation);
    if (megaGrade) params.set('grade', megaGrade);
    if (megaDuration) params.set('duration', megaDuration);

    setTreksMenuOpen(false);

    router.push(params.toString() ? `/treks?${params.toString()}` : '/treks');
  };

  /* =======================================================
     RESET MEGA MENU FILTERS
  ======================================================= */

  const resetMegaFilters = () => {
    setMegaMonth('');
    setMegaSeason('');
    setMegaLocation('');
    setMegaGrade('');
    setMegaDuration('');
  };

  /* =======================================================
     INLINE SEARCH SUBMIT
  ======================================================= */

  const handleInlineSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setInlineFocused(false);

    const trimmed = inlineQuery.trim();

    router.push(trimmed ? `/treks?q=${encodeURIComponent(trimmed)}` : '/treks');
  };

  const waHref = `https://wa.me/${company.contacts.whatsappNumber}`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-primary text-white shadow-md">
        {/* Top Utility Strip */}
        <div className="border-b border-white/10 bg-black/25">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs text-secondary-light sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`tel:${company.contacts.phones[0].replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 font-medium transition hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-accent" />
                <span className="tabular-nums">{company.contacts.phones[0]}</span>
              </a>

              <a
                href={`tel:${company.contacts.phones[1].replace(/\s+/g, '')}`}
                className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"
              >
                <span className="tabular-nums">{company.contacts.phones[1]}</span>
              </a>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-accent"
              >
                <MessageCircle className="h-3.5 w-3.5 text-accent" />
                <span>WhatsApp Us</span>
              </a>
            </div>

            {/* Global Search */}
            <div
              ref={searchWrapperRef}
              className="relative w-full sm:w-80 md:w-[400px] lg:w-[440px]"
            >
              <form onSubmit={handleInlineSearchSubmit} className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-secondary" />

                <input
                  type="search"
                  value={inlineQuery}
                  onFocus={() => setInlineFocused(true)}
                  onChange={(e) => {
                    setInlineQuery(e.target.value);
                    setInlineFocused(true);
                  }}
                  aria-label="Global trek and destination search"
                  placeholder="Search treks, months, regions (Kedarkantha, Nepal, Jan)..."
                  className="w-full rounded-lg border border-white/20 bg-white/10 py-1.5 pl-10 pr-20 text-xs text-white placeholder:text-secondary-light/75 focus:border-accent focus:bg-white/15 focus:outline-none sm:text-sm"
                />

                <button
                  type="submit"
                  className="absolute right-1.5 rounded bg-primary px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-primary-hover"
                >
                  Search
                </button>
              </form>

              {inlineFocused && debouncedInline.length > 0 && inlineResults && (
                <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-border bg-surface p-3 text-ink shadow-2xl">
                  {inlineResults.treks.length > 0 ? (
                    <div className="space-y-1">
                      <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-primary">
                        Matching Treks
                      </p>

                      {inlineResults.treks.slice(0, 5).map((t) => (
                        <Link
                          key={t.slug}
                          href={`/treks/${t.slug}`}
                          onClick={() => setInlineFocused(false)}
                          className="flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 transition hover:bg-canvas"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={t.heroImage}
                              alt={t.name}
                              className="h-9 w-12 rounded object-cover"
                            />

                            <div>
                              <p className="text-xs font-bold text-ink">{t.name}</p>

                              <p className="text-[11px] text-ink-muted">
                                {t.region} · {t.durationDays} Days
                              </p>
                            </div>
                          </div>

                          <span className="text-xs font-bold tabular-nums text-primary">
                            {formatInr(t.startingPriceInr)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="px-2 py-2 text-xs text-ink-muted">
                      No direct route match—press Enter to browse full catalog.
                    </p>
                  )}

                  {inlineResults.categories.length > 0 && (
                    <div className="mt-2 border-t border-border pt-2">
                      <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-primary">
                        Categories
                      </p>

                      <div className="mt-1 flex flex-wrap gap-1.5 px-2">
                        {inlineResults.categories.map((cat) => (
                          <Link
                            key={cat.href}
                            href={cat.href}
                            onClick={() => setInlineFocused(false)}
                            className="rounded border border-border bg-canvas px-2 py-1 text-[11px] font-medium text-ink hover:border-primary hover:text-primary"
                          >
                            {cat.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between border-t border-border px-2 pt-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        setInlineFocused(false);
                        setSearchOpen(true);
                      }}
                      className="font-semibold text-primary hover:underline"
                    >
                      Open full search modal (⌘K)
                    </button>

                    <Link
                      href={`/treks?q=${encodeURIComponent(debouncedInline)}`}
                      onClick={() => setInlineFocused(false)}
                      className="inline-flex items-center gap-1 font-semibold text-ink hover:text-primary"
                    >
                      All results <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Navigation Row */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center py-0.5 focus:outline-none focus:ring-2 focus:ring-secondary"
            aria-label="Universal Camper Homepage"
          >
            <img
              src="/assets/aistudio/Universal-camper-Logo-1_0905e824.webp"
              alt="Universal Camper"
              className="h-16 w-auto object-contain sm:h-[72px] lg:h-[76px]"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
            {/* Treks Mega Menu */}
            <div
              className="relative"
              onMouseEnter={openTreksMegaMenu}
              onMouseLeave={scheduleCloseAllMenus}
            >
              <Link
                href="/treks"
                onClick={() => setTreksMenuOpen(false)}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  treksMenuOpen ? 'bg-white/15 text-white' : 'text-white hover:bg-white/10'
                }`}
              >
                <span>Treks</span>

                <ChevronDown
                  className={`h-3.5 w-3.5 text-secondary transition-transform ${
                    treksMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </Link>

              {treksMenuOpen && (
                <div className="fixed left-1/2 top-[124px] z-50 w-[min(94vw,1180px)] -translate-x-1/2 pt-2">
                  <div className="max-h-[82vh] overflow-y-auto rounded-lg border border-border bg-surface p-6 text-ink shadow-xl">
                    {/* Quick Filters */}
                    <form
                      onSubmit={handleApplyMegaFilters}
                      className="mb-6 rounded-lg border border-border bg-canvas p-4"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                          <Filter className="h-3.5 w-3.5" />
                          <span>Quick Filter All Himalayan Treks</span>
                        </div>

                        <div className="flex items-center gap-3 text-xs">
                          {hasMegaFilter && (
                            <span className="font-semibold text-primary">
                              {isMegaFiltering
                                ? 'Matching...'
                                : `${megaFilterResult?.total ?? 0} trek${
                                    megaFilterResult?.total === 1 ? '' : 's'
                                  } matched`}
                            </span>
                          )}

                          {hasMegaFilter && (
                            <button
                              type="button"
                              onClick={resetMegaFilters}
                              className="font-semibold text-primary hover:underline"
                            >
                              Reset
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setTreksMenuOpen(false)}
                            aria-label="Close treks filter modal"
                            className="rounded p-1 text-ink-muted hover:text-ink"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Same CommonDropdowns as TrekCatalogClient */}
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                        {/* Month */}
                        <div className="min-w-0">
                          <CommonDropdown
                            ariaLabel="Filter by month"
                            placeholder="All Months"
                            options={TREK_MONTH_OPTIONS}
                            value={megaMonth}
                            onChange={setMegaMonth}
                          />
                        </div>

                        {/* Season */}
                        <div className="min-w-0">
                          <CommonDropdown
                            ariaLabel="Filter by season"
                            placeholder="All Seasons"
                            options={TREK_SEASON_OPTIONS}
                            value={megaSeason}
                            onChange={setMegaSeason}
                          />
                        </div>

                        {/* Region - Dynamic Location API */}
                        <div className="min-w-0">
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
                            value={megaLocation}
                            onChange={setMegaLocation}
                            clearable
                          />

                          {isLocationsError && (
                            <p className="mt-1 px-1 text-[10px] text-red-500">
                              Could not load regions.
                            </p>
                          )}
                        </div>

                        {/* Difficulty (API key: grade) */}
                        <div className="min-w-0">
                          <CommonDropdown
                            ariaLabel="Filter by difficulty"
                            placeholder="All Difficulty Levels"
                            options={TREK_GRADE_OPTIONS}
                            value={megaGrade}
                            onChange={setMegaGrade}
                          />
                        </div>

                        {/* Duration */}
                        <div className="min-w-0">
                          <CommonDropdown
                            ariaLabel="Filter by duration"
                            placeholder="Any Duration"
                            options={TREK_DURATION_OPTIONS}
                            value={megaDuration}
                            onChange={setMegaDuration}
                          />
                        </div>

                        {/* Apply */}
                        <div className="flex items-end">
                          <button
                            type="submit"
                            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                          >
                            <span>Apply Filters</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Filtered Trek Results */}
                      {hasMegaFilter && (
                        <div className="mt-3 border-t border-border pt-3">
                          {isMegaFiltering ? (
                            <div className="flex items-center justify-center gap-2 py-4 text-xs text-ink-muted">
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                              Finding matching treks...
                            </div>
                          ) : isMegaFilterError ? (
                            <p className="py-3 text-center text-xs text-red-500">
                              Unable to load matching treks. Please try again.
                            </p>
                          ) : megaFilterResult?.treks?.length ? (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              {megaFilterResult.treks.slice(0, 6).map((t) => (
                                <Link
                                  key={t._id}
                                  href={`/treks/${t.slug}`}
                                  onClick={() => setTreksMenuOpen(false)}
                                  className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 transition hover:border-primary hover:bg-primary/5"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-bold text-ink">{t.name}</p>

                                    <p className="mt-0.5 truncate text-[11px] text-ink-muted">
                                      {/* {t.region} · {t.durationDays} Days · {t.difficulty} */}
                                    </p>
                                  </div>

                                  <span className="shrink-0 text-xs font-bold tabular-nums text-primary">
                                    {formatInr(t.startingPriceInr)}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          ) : (
                            <p className="py-3 text-center text-xs text-ink-muted">
                              No treks match the selected filters.
                            </p>
                          )}
                        </div>
                      )}
                    </form>

                    {/* 3-Column Mega Menu */}
                    <div className="grid grid-cols-12 gap-6">
                      {/* Column 1 */}
                      <div className="col-span-4 border-r border-border pr-5">
                        {/* Month */}
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          Browse by Month
                        </p>

                        <div className="mt-2 grid grid-cols-4 gap-1">
                          {TREK_MONTH_OPTIONS.filter(
                            (item) => item.value && item.value !== 'all'
                          ).map((item) => (
                            <Link
                              key={item.value}
                              href={`/treks/category/month/${encodeURIComponent(item.value)}`}
                              onClick={() => setTreksMenuOpen(false)}
                              className="rounded px-2 py-1 text-xs font-medium text-ink-muted transition hover:font-bold hover:text-primary hover:underline"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>

                        {/* Season */}
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
                          By Season
                        </p>

                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {TREK_SEASON_OPTIONS.filter(
                            (item) => item.value && item.value !== 'all'
                          ).map((item) => (
                            <Link
                              key={item.value}
                              href={`/treks/category/season/${encodeURIComponent(item.value)}`}
                              onClick={() => setTreksMenuOpen(false)}
                              className="rounded border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink transition hover:font-bold hover:text-primary hover:underline"
                            >
                              {item.label.replace(' Treks', '')}
                            </Link>
                          ))}
                        </div>

                        {/* Dynamic Location API */}
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
                          By Location
                        </p>

                        <ul className="mt-1.5 space-y-1">
                          {isLocationsLoading ? (
                            <li className="text-xs text-ink-muted">Loading locations...</li>
                          ) : isLocationsError ? (
                            <li className="text-xs text-red-500">Unable to load locations.</li>
                          ) : locationOptions.length > 0 ? (
                            locationOptions
                              .filter((item) => item.value && item.value !== 'all')
                              .map((item) => (
                                <li key={item.value}>
                                  <Link
                                    href={`/treks/category/location/${encodeURIComponent(item.value)}`}
                                    onClick={() => setTreksMenuOpen(false)}
                                    className="block py-0.5 text-xs font-medium text-ink-muted transition hover:font-bold hover:text-primary hover:underline"
                                  >
                                    {item.label}
                                  </Link>
                                </li>
                              ))
                          ) : (
                            <li className="text-xs text-ink-muted">No locations available.</li>
                          )}
                        </ul>

                        {/* Difficulty (API key: grade) */}
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
                          By Difficulty
                        </p>

                        <div className="mt-1.5 space-y-1">
                          {TREK_GRADE_OPTIONS.filter(
                            (item) => item.value && item.value !== 'all'
                          ).map((item) => (
                            <Link
                              key={item.value}
                              href={`/treks/category/grade/${encodeURIComponent(item.value)}`}
                              onClick={() => setTreksMenuOpen(false)}
                              className="block text-xs font-medium text-ink-muted transition hover:font-bold hover:text-primary hover:underline"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>

                        {/* Duration */}
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
                          By Duration
                        </p>

                        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                          {TREK_DURATION_OPTIONS.filter(
                            (item) => item.value && item.value !== 'all'
                          ).map((item) => (
                            <Link
                              key={item.value}
                              href={`/treks/category/duration/${encodeURIComponent(item.value)}`}
                              onClick={() => setTreksMenuOpen(false)}
                              className="text-xs font-medium text-ink-muted transition hover:font-bold hover:text-primary hover:underline"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Column 2 */}
                      <div className="col-span-4 border-r border-border pr-5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                            Leaving Soon Batches
                          </p>

                          <Link
                            href="/upcoming-treks"
                            onClick={() => setTreksMenuOpen(false)}
                            className="text-[11px] font-semibold text-primary hover:underline"
                          >
                            View full departure calendar →
                          </Link>
                        </div>

                        <div className="mt-2.5 grid gap-2">
                          {leavingSoonBatches.slice(0, 3).map((b) => (
                            <Link
                              key={b.batchId}
                              href={`/booking?trek=${b.trekSlug}&batch=${b.batchId}`}
                              onClick={() => setTreksMenuOpen(false)}
                              className="block rounded-lg border border-border bg-canvas px-3 py-2 transition hover:border-primary/40"
                            >
                              <div className="flex items-center justify-between text-xs font-semibold text-ink">
                                <span>{b.trekName}</span>

                                <span className="tabular-nums text-primary">
                                  {formatInr(b.priceInr)}
                                </span>
                              </div>

                              <p className="mt-0.5 text-[11px] text-ink-muted">
                                {b.departureDateIso} · {b.availableSeats} seats left · {b.status}
                              </p>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Other Popular Treks */}
                      <div className="col-span-4">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                            Other Popular Treks
                          </p>

                          <Link
                            href="/treks"
                            onClick={() => setTreksMenuOpen(false)}
                            className="text-[11px] font-semibold text-primary hover:underline"
                          >
                            View all treks →
                          </Link>
                        </div>

                        <ul className="mt-2 space-y-1.5">
                          {isOtherPopularTreksLoading ? (
                            <li className="py-2 text-xs text-ink-muted">
                              Loading popular treks...
                            </li>
                          ) : isOtherPopularTreksError ? (
                            <li className="py-2 text-xs text-red-500">
                              Unable to load popular treks.
                            </li>
                          ) : otherPopularTreks.length > 0 ? (
                            otherPopularTreks.map((t) => (
                              <li key={t._id}>
                                <Link
                                  href={`/treks/${t.slugUrl}?${t._id}`}
                                  onClick={() => setTreksMenuOpen(false)}
                                  className="block rounded-lg px-2 py-0.5 text-xs font-medium text-ink transition hover:bg-canvas hover:text-primary"
                                >
                                  {t.name}
                                </Link>
                              </li>
                            ))
                          ) : (
                            <li className="py-2 text-xs text-ink-muted">
                              No popular treks available.
                            </li>
                          )}
                        </ul>

                        {/* Upcoming Treks */}
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
                          Upcoming Treks
                        </p>

                        <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1">
                          {/* {SOW_UPCOMING_TREKS.map((t) => (
                            <li key={t.slug}>
                              <Link
                                href={`/treks/${t.slug}`}
                                onClick={() => setTreksMenuOpen(false)}
                                className="block truncate py-0.5 text-xs font-medium text-ink transition hover:text-primary"
                              >
                                {t.name}
                              </Link>
                            </li>
                          ))} */}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/upcoming-treks"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Upcoming Treks
            </Link>

            {/* Tours Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                clearMenuCloseTimer();
                setOpenDropdown('tours');
                setTreksMenuOpen(false);
              }}
              onMouseLeave={scheduleCloseAllMenus}
            >
              <Link
                href="/tours/corporate"
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <span>Tours &amp; Customization</span>
                <ChevronDown className="h-3.5 w-3.5 text-secondary" />
              </Link>

              {openDropdown === 'tours' && (
                <div className="absolute left-0 top-full z-50 w-64 pt-2">
                  <div className="rounded-lg border border-border bg-surface p-2.5 text-ink shadow-xl">
                    {TOURS_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}

                    <Link
                      href="/tours/customized"
                      onClick={() => setOpenDropdown(null)}
                      className="mt-1.5 block border-t border-border px-3 pb-1 pt-2.5 text-xs font-bold text-primary hover:underline"
                    >
                      Request a custom quote →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/trek-updates"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Trek Updates &amp; Weather
            </Link>

            {/* Learn Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                clearMenuCloseTimer();
                setOpenDropdown('learn');
                setTreksMenuOpen(false);
              }}
              onMouseLeave={scheduleCloseAllMenus}
            >
              <Link
                href="/blogs"
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <span>Learn</span>
                <ChevronDown className="h-3.5 w-3.5 text-secondary" />
              </Link>

              {openDropdown === 'learn' && (
                <div className="absolute left-0 top-full z-50 w-64 pt-2">
                  <div className="rounded-lg border border-border bg-surface p-2 text-ink shadow-xl">
                    {LEARN_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* About Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                clearMenuCloseTimer();
                setOpenDropdown('about');
                setTreksMenuOpen(false);
              }}
              onMouseLeave={scheduleCloseAllMenus}
            >
              <Link
                href="/about"
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <span>About</span>
                <ChevronDown className="h-3.5 w-3.5 text-secondary" />
              </Link>

              {openDropdown === 'about' && (
                <div className="absolute right-0 top-full z-50 w-60 pt-2">
                  <div className="rounded-lg border border-border bg-surface p-2 text-ink shadow-xl">
                    {ABOUT_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/wishlist"
              aria-label="My Wishlist"
              title="My Wishlist"
              className="hidden items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10 sm:inline-flex"
            >
              <Heart className="h-3.5 w-3.5" />
            </Link>

            <Link
              href={user ? '/account' : '/login'}
              className="hidden items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10 sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              <span>{user ? user.fullName.split(' ')[0] : 'Login / Register'}</span>
            </Link>

            <Link
              href="/booking"
              className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-primary-hover sm:text-sm"
            >
              Book Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex rounded-lg border border-white/20 p-2 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="ml-auto flex h-full w-full max-w-sm flex-col overflow-y-auto bg-surface p-5 text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-sm font-bold text-primary">Navigation</span>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg border border-border p-1.5 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Mobile Treks */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === 'treks' ? null : 'treks')}
                  className="flex w-full items-center justify-between rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink"
                >
                  <span className="inline-flex items-center gap-2">
                    <Compass className="h-4 w-4 text-primary" />
                    Treks
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileSection === 'treks' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileSection === 'treks' && (
                  <div className="mt-2 space-y-1 pl-3">
                    <Link
                      href="/treks"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded px-2 py-1.5 text-xs font-semibold text-primary"
                    >
                      All Treks →
                    </Link>

                    {/* {SOW_UPCOMING_TREKS.map((t) => (
                      <Link
                        key={t.slug}
                        href={`/treks/${t.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-2 py-1 text-xs text-ink-muted hover:text-primary"
                      >
                        {t.name}
                      </Link>
                    ))} */}
                  </div>
                )}
              </div>

              <Link
                href="/upcoming-treks"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink"
              >
                <Calendar className="h-4 w-4 text-primary" />
                Upcoming Treks
              </Link>

              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink"
              >
                <Heart className="h-4 w-4 text-primary" />
                My Wishlist
              </Link>

              {/* Mobile Tours */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === 'tours' ? null : 'tours')}
                  className="flex w-full items-center justify-between rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Tours &amp; Customization
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileSection === 'tours' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileSection === 'tours' && (
                  <div className="mt-2 space-y-1 pl-3">
                    {TOURS_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-2 py-1 text-xs text-ink-muted hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/trek-updates"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink"
              >
                Trek Updates &amp; Weather
              </Link>

              {/* Mobile Learn */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === 'learn' ? null : 'learn')}
                  className="flex w-full items-center justify-between rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink"
                >
                  <span>Learn</span>

                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileSection === 'learn' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileSection === 'learn' && (
                  <div className="mt-2 space-y-1 pl-3">
                    {LEARN_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-2 py-1 text-xs text-ink-muted hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile About */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSection(mobileSection === 'about' ? null : 'about')}
                  className="flex w-full items-center justify-between rounded-lg bg-canvas px-3 py-2 text-sm font-semibold text-ink"
                >
                  <span>About</span>

                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileSection === 'about' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mobileSection === 'about' && (
                  <div className="mt-2 space-y-1 pl-3">
                    {ABOUT_MENU_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-2 py-1 text-xs text-ink-muted hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
