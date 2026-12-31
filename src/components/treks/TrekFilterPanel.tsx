'use client';

import {
  Calendar,
  Clock,
  Gauge,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  SunSnow,
  X,
} from 'lucide-react';
import { CommonDropdown, type DropdownOption } from '@/components/common/CommonDropdown';
import { TrekSort } from '@/lib/enums';
import {
  TREK_DURATION_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_MONTH_OPTIONS,
  TREK_SEASON_OPTIONS,
  TREK_SORT_OPTIONS,
} from '@/lib/options';

export interface TrekFilterValues {
  q: string;
  month: string;
  season: string;
  location: string;
  /** Backend query parameter key is `grade`; displayed to users as "Difficulty". */
  grade: string;
  duration: string;
  sort: TrekSort;
}

interface TrekFilterPanelProps {
  values: TrekFilterValues;
  locationOptions: DropdownOption[];
  isLocationsLoading?: boolean;
  onSearchSubmit: (e: React.FormEvent) => void;
  onChange: <K extends keyof TrekFilterValues>(key: K, value: TrekFilterValues[K]) => void;
  onReset: () => void;
  activeCount: number;
  mobile?: boolean;
  onClose?: () => void;
}

export function TrekFilterPanel({
  values,
  locationOptions,
  isLocationsLoading = false,
  onSearchSubmit,
  onChange,
  onReset,
  activeCount,
  mobile = false,
  onClose,
}: TrekFilterPanelProps) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <h2 className="font-display text-base font-bold text-ink">Filter Treks</h2>
          {activeCount > 0 && (
            <span className="text-xs font-semibold text-primary tabular-nums">
              ({activeCount})
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
          {mobile && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close filters"
              className="rounded-lg border border-border p-1.5 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        <form onSubmit={onSearchSubmit}>
          <label className="mb-1.5 block text-xs font-semibold text-ink">Search</label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
            <input
              type="search"
              value={values.q}
              onChange={(e) => onChange('q', e.target.value)}
              placeholder="Trek name, pass, or valley"
              className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-9 pr-16 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-primary-hover"
            >
              Go
            </button>
          </div>
        </form>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">Sort By</label>
          <CommonDropdown
            ariaLabel="Sort treks"
            placeholder="Featured"
            options={TREK_SORT_OPTIONS}
            value={values.sort}
            onChange={(val) => onChange('sort', (val || TrekSort.FEATURED) as TrekSort)}
          />
        </div>

        <div className="border-t border-border/70 pt-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            <span>Region</span>
          </div>
          <CommonDropdown
            ariaLabel="Filter by region"
            placeholder={isLocationsLoading ? 'Loading regions...' : 'All Regions'}
            options={locationOptions}
            value={values.location}
            onChange={(val) => onChange('location', val)}
            clearable
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            <span>Month</span>
          </div>
          <CommonDropdown
            ariaLabel="Filter by month"
            placeholder="All Months"
            options={TREK_MONTH_OPTIONS}
            value={values.month}
            onChange={(val) => onChange('month', val)}
            clearable
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
            <SunSnow className="h-3.5 w-3.5 text-primary" />
            <span>Season</span>
          </div>
          <CommonDropdown
            ariaLabel="Filter by season"
            placeholder="All Seasons"
            options={TREK_SEASON_OPTIONS}
            value={values.season}
            onChange={(val) => onChange('season', val)}
            clearable
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Gauge className="h-3.5 w-3.5 text-primary" />
            <span>Difficulty</span>
          </div>
          <CommonDropdown
            ariaLabel="Filter by difficulty"
            placeholder="All Difficulty Levels"
            options={TREK_GRADE_OPTIONS}
            value={values.grade}
            onChange={(val) => onChange('grade', val)}
            clearable
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>Duration</span>
          </div>
          <CommonDropdown
            ariaLabel="Filter by duration"
            placeholder="Any Duration"
            options={TREK_DURATION_OPTIONS}
            value={values.duration}
            onChange={(val) => onChange('duration', val)}
            clearable
          />
        </div>
      </div>

      {mobile && onClose && (
        <div className="border-t border-border p-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            Show Results
          </button>
        </div>
      )}
    </div>
  );
}
