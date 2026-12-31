'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Compass, Mountain, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildTrekHref, formatDifficultyLabel } from '@/lib/helper';
import { formatInr } from '@/lib/pricing';
import { fetchGlobalSearch, type GlobalSearchResponse } from '@/lib/services/trek.service';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const FALLBACK_IMG = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 200);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => {
        setActiveIndex(0);
        inputRef.current?.focus();
      }, 20);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [open]);

  const { data, isFetching } = useQuery<GlobalSearchResponse>({
    queryKey: ['global-search', debouncedQuery],
    queryFn: () => fetchGlobalSearch(debouncedQuery),
    enabled: open,
  });

  const flatLinks = useMemo(() => {
    if (!data) return [];
    return [
      ...data.treks.map((t) => ({
        href: buildTrekHref({ slug: t.slug, _id: t._id }),
        label: t.name,
      })),
      ...data.categories.map((c) => ({ href: c.href, label: c.label })),
    ];
  }, [data]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' && flatLinks.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % flatLinks.length);
      } else if (e.key === 'ArrowUp' && flatLinks.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + flatLinks.length) % flatLinks.length);
      } else if (e.key === 'Enter' && flatLinks[activeIndex]) {
        e.preventDefault();
        router.push(flatLinks[activeIndex].href);
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, flatLinks, activeIndex, onClose, router]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Global trek and destination search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-primary" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search treks, months, regions (e.g. Hampta, Himachal, Winter)..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {isFetching && (
            <p className="py-4 text-center text-xs text-ink-muted">
              Searching live trek catalog...
            </p>
          )}

          {data && data.treks.length > 0 && (
            <div className="mb-5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Treks &amp; Expeditions
              </p>
              <div className="space-y-1">
                {data.treks.map((trek, idx) => {
                  const href = buildTrekHref({ slug: trek.slug, _id: trek._id });
                  const difficulty = formatDifficultyLabel(trek.grade);
                  return (
                    <Link
                      key={trek._id || trek.slug}
                      href={href}
                      onClick={onClose}
                      className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition ${
                        idx === activeIndex
                          ? 'bg-surface-muted ring-1 ring-primary/30'
                          : 'hover:bg-surface-muted'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                          <img
                            src={trek.heroImage || FALLBACK_IMG}
                            alt={trek.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = FALLBACK_IMG;
                            }}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{trek.name}</p>
                          <p className="truncate text-xs text-ink-muted">
                            {trek.region}
                            {trek.durationDays ? ` · ${trek.durationDays} Days` : ''}
                            {difficulty ? ` · Difficulty: ${difficulty}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-semibold tabular-nums text-primary">
                        {trek.startingPriceInr ? formatInr(trek.startingPriceInr) : 'Request Price'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {data && data.categories.length > 0 && (
            <div className="mb-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Browse by Difficulty, Season &amp; Region
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {data.categories.map((cat) => (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onClick={onClose}
                    className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2.5 transition hover:border-primary/40 hover:bg-surface-muted"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Compass className="h-4 w-4 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">{cat.label}</p>
                        <p className="truncate text-[11px] text-ink-muted">{cat.subtitle}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {data &&
            !isFetching &&
            debouncedQuery &&
            data.treks.length === 0 &&
            data.categories.length === 0 && (
              <div className="py-8 text-center">
                <Mountain className="mx-auto h-7 w-7 text-ink-muted" />
                <p className="mt-2 text-sm font-medium text-ink">
                  No direct match for &ldquo;{debouncedQuery}&rdquo;
                </p>
                <Link
                  href={`/treks?search=${encodeURIComponent(debouncedQuery)}`}
                  onClick={onClose}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  Search full trek catalog <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-muted/60 px-4 py-2.5 text-[11px] text-ink-muted">
          <span>Use ↑ ↓ keys and Enter to open · Esc to close</span>
          <Link
            href="/suggest-trek"
            onClick={onClose}
            className="font-semibold text-primary hover:underline"
          >
            Need help choosing? Suggest Me a Trek →
          </Link>
        </div>
      </div>
    </div>
  );
}
