'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar, MapPin, Mountain } from 'lucide-react';
import { useMemo, useState } from 'react';
import { InfiniteScrollSentinel } from '@/components/common/InfiniteScrollSentinel';
import { formatInr } from '@/lib/pricing';
import { fetchUpcomingBatchesFromTreks } from '@/lib/services/trek.service';
import type { TrekBatch } from '@/types/domain';

interface UpcomingBatchesClientProps {
  initialBatches?: TrekBatch[];
}

const PAGE_SIZE = 9;

export function UpcomingBatchesClient({ initialBatches = [] }: UpcomingBatchesClientProps) {
  const [selectedMonth, setSelectedMonth] = useState('All');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const { data: batches = initialBatches, isLoading } = useQuery({
    queryKey: ['upcoming-batches'],
    queryFn: ({ signal }) => fetchUpcomingBatchesFromTreks(signal),
    initialData: initialBatches.length > 0 ? initialBatches : undefined,
    staleTime: 2 * 60 * 1000,
  });

  const months = useMemo(
    () => ['All', ...Array.from(new Set(batches.map((b) => b.month).filter(Boolean)))],
    [batches]
  );
  const regions = useMemo(
    () => ['All', ...Array.from(new Set(batches.map((b) => b.region).filter(Boolean)))],
    [batches]
  );

  const filtered = useMemo(
    () =>
      batches.filter(
        (b) =>
          (selectedMonth === 'All' || b.month === selectedMonth) &&
          (selectedRegion === 'All' || b.region === selectedRegion)
      ),
    [batches, selectedMonth, selectedRegion]
  );

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visible.length < filtered.length;

  if (isLoading && batches.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {batches.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-3 border-b border-border pb-5">
          <select
            aria-label="Filter batches by month"
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {m === 'All' ? 'All Months' : m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter batches by region"
            value={selectedRegion}
            onChange={(e) => {
              setSelectedRegion(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === 'All' ? 'All Regions' : r}
              </option>
            ))}
          </select>

          <span className="ml-auto text-sm text-ink-muted">
            {filtered.length} scheduled {filtered.length === 1 ? 'batch' : 'batches'}
          </span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <Mountain className="mx-auto h-10 w-10 text-primary/60" />
          <h2 className="mt-4 font-display text-xl font-bold text-ink">
            Fixed Batch Dates Are Updating
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
            Live departure slots are being added to our calendar. Browse all active treks or request
            a custom departure date with our mountain team.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/treks"
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Browse All Treks
            </Link>
            <Link
              href="/tours/customized"
              className="rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
            >
              Request Custom Dates
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((batch) => (
              <article
                key={batch.batchId}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>{batch.region || 'Himalayas'}</span>
                    <span>·</span>
                    <span>{batch.status}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                    {batch.trekName}
                  </h3>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span>
                      {batch.departureDateIso || 'TBD'}
                      {batch.returnDateIso ? ` → ${batch.returnDateIso}` : ''}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {batch.durationDays} Days · {batch.availableSeats} seats left
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                  <span className="font-display text-lg font-bold tabular-nums text-primary">
                    {batch.priceInr ? formatInr(batch.priceInr) : 'On Request'}
                  </span>
                  <Link
                    href={`/treks/${encodeURIComponent(batch.trekSlug)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>View &amp; Book</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <InfiniteScrollSentinel
            hasNextPage={hasMore}
            isFetchingNextPage={false}
            isError={false}
            onLoadMore={() => setVisibleCount((c) => c + PAGE_SIZE)}
            loadedCount={visible.length}
            label="upcoming batches"
          />
        </>
      )}
    </section>
  );
}
