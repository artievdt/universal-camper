'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Compass, Search } from 'lucide-react';
import { useState } from 'react';
import { formatInr } from '@/lib/pricing';
import {
  TREK_DURATION_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_MONTH_OPTIONS,
} from '@/lib/options';
import { fetchFilteredTreks, fetchTrekLocations } from '@/lib/services/trek.service';
import type { Trek } from '@/types/domain';

function getTrekDurationLabel(trek: Trek): string {
  const days = trek.highlights
    ?.find((item) => ['days', 'duration'].includes(item.key?.toLowerCase()))
    ?.value?.trim();
  return days ? `${days} Days` : '';
}

export function TrekFinder() {
  const router = useRouter();
  const [month, setMonth] = useState('');
  const [location, setLocation] = useState('');
  const [grade, setGrade] = useState('');
  const [duration, setDuration] = useState('');

  const { data: locationOptions = [], isLoading: isLocationsLoading } = useQuery({
    queryKey: ['trek-locations'],
    queryFn: ({ signal }) => fetchTrekLocations(signal),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const hasFilters = Boolean(month || location || grade || duration);

  const queryString = new URLSearchParams(
    Object.entries({ month, location, grade, duration }).filter(([, v]) => Boolean(v))
  ).toString();

  const { data, isFetching } = useQuery<{ treks: Trek[]; total: number }>({
    queryKey: ['trek-finder-preview', month, location, grade, duration],
    queryFn: () => fetchFilteredTreks({ month, location, grade, duration }),
    enabled: hasFilters,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(queryString ? `/treks?${queryString}` : '/treks');
  };

  return (
    <section className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <Compass className="h-4 w-4" />
            <span>API-Driven Trek Finder</span>
          </div>
          <Link href="/suggest-trek" className="text-xs font-semibold text-primary hover:underline">
            Unsure where to start? Try Suggest Me a Trek →
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="finder-month"
              className="block text-[11px] font-semibold text-ink-muted"
            >
              Preferred Month
            </label>
            <select
              id="finder-month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="">All Months</option>
              {TREK_MONTH_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-location"
              className="block text-[11px] font-semibold text-ink-muted"
            >
              Himalayan Region
            </label>
            <select
              id="finder-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="">{isLocationsLoading ? 'Loading regions...' : 'All Regions'}</option>
              {locationOptions.map((loc) => (
                <option key={loc.value} value={loc.value}>
                  {loc.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-difficulty"
              className="block text-[11px] font-semibold text-ink-muted"
            >
              Difficulty
            </label>
            <select
              id="finder-difficulty"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="">All Levels</option>
              {TREK_GRADE_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-duration"
              className="block text-[11px] font-semibold text-ink-muted"
            >
              Duration
            </label>
            <select
              id="finder-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="">Any Duration</option>
              {TREK_DURATION_OPTIONS.map((dur) => (
                <option key={dur.value} value={dur.value}>
                  {dur.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <Search className="h-4 w-4" />
              <span>Find Treks</span>
            </button>
          </div>
        </form>

        {hasFilters && (
          <div className="mt-4 border-t border-border pt-4">
            {isFetching ? (
              <p className="text-xs text-ink-muted">Matching routes across catalog...</p>
            ) : data && data.treks.length > 0 ? (
              <div>
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">
                    {data.total} matching trek{data.total === 1 ? '' : 's'} found
                  </span>
                  <Link
                    href={queryString ? `/treks?${queryString}` : '/treks'}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    View all results <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {data.treks.slice(0, 3).map((t) => {
                    const durationLabel = getTrekDurationLabel(t);
                    const locationLabel = t.stateId || t.region || '';
                    const href = t.slugUrl ? `/treks/${t.slugUrl}?${t._id}` : `/treks/${t.slug}`;
                    return (
                      <Link
                        key={t._id}
                        href={href}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-canvas px-3 py-2 text-xs transition hover:border-primary/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{t.name}</p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {[locationLabel, durationLabel].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <span className="shrink-0 font-bold tabular-nums text-primary">
                          {formatInr(Number(t.price ?? t.startingPriceInr ?? 0))}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                No single trek matches that exact combination. Try broadening the month or
                difficulty.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
