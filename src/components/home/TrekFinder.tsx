'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import { CommonDropdown } from '@/components/common/CommonDropdown';
import {
  TREK_DURATION_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_MONTH_OPTIONS,
} from '@/lib/options';
import { fetchTrekLocations } from '@/lib/services/trek.service';

export function TrekFinder() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [month, setMonth] = useState('');
  const [grade, setGrade] = useState('');
  const [duration, setDuration] = useState('');

  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['trek-locations'],
    queryFn: ({ signal }) => fetchTrekLocations(signal),
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (location) params.set('location', location);
    if (month) params.set('month', month);
    if (grade) params.set('grade', grade);
    if (duration) params.set('duration', duration);
    router.push(params.toString() ? `/treks?${params.toString()}` : '/treks');
  };

  return (
    <section
      aria-label="Find your trek"
      className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-4 shadow-lg sm:grid-cols-2 lg:grid-cols-12 lg:items-end lg:p-5"
      >
        <div className="lg:col-span-3">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Search Trek
          </label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Hampta Pass, Brahmatal..."
              className="min-h-10 w-full rounded-lg border border-border bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Region
          </label>
          <CommonDropdown
            ariaLabel="Select region"
            placeholder={isLoading ? 'Loading...' : 'All Regions'}
            options={locations}
            value={location}
            onChange={setLocation}
            clearable
          />
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Month
          </label>
          <CommonDropdown
            ariaLabel="Select month"
            placeholder="Any Month"
            options={TREK_MONTH_OPTIONS}
            value={month}
            onChange={setMonth}
            clearable
          />
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Difficulty
          </label>
          <CommonDropdown
            ariaLabel="Select difficulty"
            placeholder="Any Difficulty"
            options={TREK_GRADE_OPTIONS}
            value={grade}
            onChange={setGrade}
            clearable
          />
        </div>

        <div className="lg:col-span-1">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Days
          </label>
          <CommonDropdown
            ariaLabel="Select duration"
            placeholder="Any"
            options={TREK_DURATION_OPTIONS}
            value={duration}
            onChange={setDuration}
            clearable
          />
        </div>

        <div className="lg:col-span-2">
          <button
            type="submit"
            className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover whitespace-nowrap"
          >
            <span>Find Treks</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </section>
  );
}
