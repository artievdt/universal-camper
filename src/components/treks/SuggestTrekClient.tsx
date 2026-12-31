'use client';

import { useQuery } from '@tanstack/react-query';
import { Compass, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { TrekCard } from '@/components/treks/TrekCard';
import type { Trek } from '@/types/domain';

export function SuggestTrekClient() {
  const [season, setSeason] = useState('Winter');
  const [experience, setExperience] = useState('Easy-Moderate');
  const [duration, setDuration] = useState('4-to-6-days');
  const [region, setRegion] = useState('');

  const queryString = new URLSearchParams(
    Object.entries({
      season,
      difficulty: experience,
      duration,
      location: region,
    }).filter(([, v]) => Boolean(v))
  ).toString();

  const { data, isFetching } = useQuery<{ treks: Trek[]; total: number }>({
    queryKey: ['suggest-trek', queryString],
    queryFn: async () => {
      const res = await fetch(`/api/treks?${queryString}`);
      if (!res.ok) throw new Error('Failed to load recommendations');
      return (await res.json()) as { treks: Trek[]; total: number };
    },
  });

  const matches = data?.treks ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <Sparkles className="h-4 w-4" />
          <span>4-Step Route Matcher</span>
        </div>
        <h2 className="mt-2 text-2xl font-bold text-ink">
          Tell Us When You Travel &amp; Your Fitness Experience
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              1. Preferred Season
            </label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="Winter">Winter (Dec – Feb)</option>
              <option value="Spring">Spring (Mar – Apr)</option>
              <option value="Summer">Summer (May – Jun)</option>
              <option value="Monsoon">Monsoon (Jul – Sep)</option>
              <option value="Autumn">Autumn (Sep – Nov)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              2. Fitness / Experience
            </label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="Easy">First-Timer (Easy)</option>
              <option value="Easy-Moderate">Fit Beginner (Easy-Moderate)</option>
              <option value="Moderate">Prior Trekker (Moderate)</option>
              <option value="Difficult">High-Altitude Veteran (Difficult)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted">3. Time Window</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="">Any Trip Length</option>
              <option value="weekend">Short Break (2–3 Days)</option>
              <option value="4-to-6-days">Standard Week (4–6 Days)</option>
              <option value="7-plus-days">Long Expedition (7+ Days)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              4. Region Preference
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            >
              <option value="">Anywhere in India or Nepal</option>
              <option value="uttarakhand">Uttarakhand</option>
              <option value="himachal-pradesh">Himachal Pradesh</option>
              <option value="jammu-kashmir">Jammu &amp; Kashmir</option>
              <option value="west-bengal">West Bengal</option>
              <option value="nepal">Nepal</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xl font-bold text-ink">
            <Compass className="h-5 w-5 text-primary" />
            <span>
              {isFetching ? 'Finding matching treks...' : `Recommended Routes (${matches.length})`}
            </span>
          </h3>
        </div>

        {matches.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matches.map((trek) => (
              <TrekCard key={trek._id} trek={trek} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center">
            <p className="text-sm text-ink-muted">
              No exact match for that combination—try setting Time Window to &ldquo;Any Trip
              Length&rdquo; or broadening Region Preference.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
