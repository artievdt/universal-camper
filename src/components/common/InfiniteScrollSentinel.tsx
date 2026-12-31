'use client';

import { useEffect, useRef } from 'react';

interface InfiniteScrollSentinelProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isError?: boolean;
  onLoadMore: () => void;
  loadedCount: number;
  totalCount?: number;
  label?: string;
}

export function InfiniteScrollSentinel({
  hasNextPage,
  isFetchingNextPage,
  isError = false,
  onLoadMore,
  loadedCount,
  totalCount,
  label = 'items',
}: InfiniteScrollSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || isFetchingNextPage || isError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: '280px 0px', threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isError, onLoadMore]);

  if (loadedCount === 0) return null;

  return (
    <div ref={sentinelRef} className="flex min-h-20 flex-col items-center justify-center py-8">
      {isFetchingNextPage ? (
        <div className="flex items-center gap-2.5 text-sm font-medium text-ink-muted">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          <span>Loading more {label}...</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm text-ink-muted">Could not load more {label}.</p>
          <button
            type="button"
            onClick={onLoadMore}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink transition hover:border-primary hover:text-primary"
          >
            Try Again
          </button>
        </div>
      ) : hasNextPage ? (
        <span className="text-xs text-ink-muted">Scroll down to load more {label}</span>
      ) : (
        <p className="text-xs font-medium text-ink-muted tabular-nums">
          Showing all {totalCount && totalCount > loadedCount ? totalCount : loadedCount} {label}
        </p>
      )}
    </div>
  );
}
