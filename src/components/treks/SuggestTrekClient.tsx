'use client';

import { useState } from 'react';
import { Compass, RotateCcw, Search } from 'lucide-react';
import { CommonDropdown } from '@/components/common/CommonDropdown';
import { TrekCard } from '@/components/treks/TrekCard';
import {
  TREK_DURATION_OPTIONS,
  TREK_GRADE_OPTIONS,
  TREK_MONTH_OPTIONS,
  TREK_SEASON_OPTIONS,
} from '@/lib/options';
import { fetchFilteredTreks } from '@/lib/services/trek.service';
import type { Trek } from '@/types/domain';

export function SuggestTrekClient() {
  const [month, setMonth] = useState('');
  const [season, setSeason] = useState('');
  const [grade, setGrade] = useState('');
  const [duration, setDuration] = useState('');
  const [results, setResults] = useState<Trek[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSuggest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetchFilteredTreks({
        month: month || undefined,
        season: season || undefined,
        grade: grade || undefined,
        duration: duration || undefined,
        page: 1,
        limit: 9,
      });
      setResults(res.treks);
    } catch {
      setError('Unable to fetch matching treks right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMonth('');
    setSeason('');
    setGrade('');
    setDuration('');
    setResults(null);
    setError('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <form
        onSubmit={(e) => void handleSuggest(e)}
        className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-2.5 border-b border-border pb-4">
          <Compass className="h-5 w-5 text-primary" />
          <h2 className="font-display text-xl font-bold text-ink">Tell Us Your Preferences</h2>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Preferred Month</label>
            <CommonDropdown
              ariaLabel="Preferred month"
              placeholder="Any Month"
              options={TREK_MONTH_OPTIONS}
              value={month}
              onChange={setMonth}
              clearable
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Season Vibe</label>
            <CommonDropdown
              ariaLabel="Season vibe"
              placeholder="Any Season"
              options={TREK_SEASON_OPTIONS}
              value={season}
              onChange={setSeason}
              clearable
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Difficulty</label>
            <CommonDropdown
              ariaLabel="Difficulty level"
              placeholder="Any Difficulty"
              options={TREK_GRADE_OPTIONS}
              value={grade}
              onChange={setGrade}
              clearable
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">Duration</label>
            <CommonDropdown
              ariaLabel="Trip duration"
              placeholder="Any Duration"
              options={TREK_DURATION_OPTIONS}
              value={duration}
              onChange={setDuration}
              clearable
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Finding matches...' : 'Suggest Matching Treks'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-3 text-sm font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </form>

      {results !== null && (
        <div className="mt-12">
          <h3 className="font-display text-2xl font-bold text-ink">
            {results.length > 0
              ? `Recommended Treks (${results.length})`
              : 'No exact match found'}
          </h3>
          {results.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((trek) => (
                <TrekCard key={trek._id} trek={trek} />
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              Try loosening one preference such as month or difficulty to uncover more Himalayan
              routes.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
