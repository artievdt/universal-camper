import { Loader2 } from 'lucide-react';

interface PageLoaderProps {
  text?: string;
  className?: string;
  showSkeleton?: boolean;
  skeletonCount?: number;
  skeletonColumns?: 1 | 2 | 3;
}

export function PageLoader({
  text = 'Loading...',
  className = '',
  showSkeleton = false,
  skeletonCount = 6,
  skeletonColumns = 3,
}: PageLoaderProps) {
  return (
    <div className={`w-full ${className}`}>
      {!showSkeleton && (
        <div className="flex flex-col items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="mt-3 text-sm font-medium text-ink-muted">{text}</p>
        </div>
      )}

      {showSkeleton && (
        <div
          className={`grid grid-cols-1 gap-5 ${
            skeletonColumns === 2
              ? 'sm:grid-cols-2'
              : skeletonColumns === 3
                ? 'sm:grid-cols-2 lg:grid-cols-3'
                : ''
          }`}
        >
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="aspect-[4/3] animate-pulse bg-surface-muted" />

              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 animate-pulse rounded bg-surface-muted" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-surface-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-surface-muted" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-surface-muted" />

                <div className="flex justify-between border-t border-border pt-4">
                  <div className="h-6 w-20 animate-pulse rounded bg-surface-muted" />
                  <div className="h-9 w-24 animate-pulse rounded bg-surface-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
