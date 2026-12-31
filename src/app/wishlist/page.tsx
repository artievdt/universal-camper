'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Compass, Heart, Mountain, RefreshCw, Sparkles } from 'lucide-react';

import { useAuth } from '@/components/providers/AuthProvider';
import { TrekCard } from '@/components/treks/TrekCard';
import { PageLoader } from '@/components/common/PageLoader';

import {
  fetchWishlist,
  deleteWishlistItem,
  getWishlistTrek,
  type WishlistItem,
} from '@/lib/services/wishlist.service';

export default function WishlistPage() {
  const queryClient = useQueryClient();
  const { token, isLoading: isAuthLoading } = useAuth();
  const hasToken = Boolean(token);

  const [removingId, setRemovingId] = useState<string | null>(null);

  /* ------------------------------------------------------------------------ */
  /* Fetch Wishlist                                                           */
  /* ------------------------------------------------------------------------ */

  const {
    data: wishlist = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery<WishlistItem[]>({
    queryKey: ['wishlist', hasToken],
    queryFn: () => fetchWishlist(token),
    staleTime: 60 * 1000,
    enabled: !isAuthLoading,
  });

  /* ------------------------------------------------------------------------ */
  /* Delete Wishlist Item                                                     */
  /* ------------------------------------------------------------------------ */

  const removeMutation = useMutation({
    mutationFn: (wishlistId: string) => deleteWishlistItem(wishlistId, token),

    onMutate: (wishlistId) => {
      setRemovingId(wishlistId);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['wishlist'],
      });
    },

    onSettled: () => {
      setRemovingId(null);
    },
  });

  const handleRemove = (wishlistId: string) => {
    if (removeMutation.isPending) {
      return;
    }

    removeMutation.mutate(wishlistId);
  };

  /* ------------------------------------------------------------------------ */
  /* Valid Wishlist Entries                                                   */
  /* ------------------------------------------------------------------------ */

  const wishlistTreks = wishlist
    .map((item) => ({
      item,
      trek: getWishlistTrek(item),
    }))
    .filter(
      (
        entry
      ): entry is {
        item: WishlistItem;
        trek: NonNullable<ReturnType<typeof getWishlistTrek>>;
      } => Boolean(entry.trek)
    );

  /* ------------------------------------------------------------------------ */
  /* Loading                                                                  */
  /* ------------------------------------------------------------------------ */

  if (isAuthLoading || isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 h-36 w-full animate-pulse rounded-2xl bg-surface-muted" />
        <PageLoader showSkeleton skeletonCount={6} skeletonColumns={3} />
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Error                                                                    */
  /* ------------------------------------------------------------------------ */

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-20 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <Heart className="h-8 w-8" />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-ink">
            Unable to load wishlist
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Something went wrong while loading your saved treks. Please try again.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* UI                                                                       */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="mx-auto min-h-[65vh] max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Unique Hero Header */}
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-surface to-surface p-6 shadow-sm sm:p-8">
        <Mountain
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-4 h-44 w-44 text-primary/10"
        />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-surface/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Your Adventure Bucket List
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                <Heart className="h-5 w-5 fill-current" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                My Wishlist
              </h1>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              Keep track of your dream Himalayan trails and jump back in whenever you&apos;re ready
              to pack your boots.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface/90 px-4 py-3 shadow-xs backdrop-blur-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Heart className="h-4 w-4 fill-primary/20" />
              </span>
              <div className="leading-tight">
                <span className="block text-lg font-bold tabular-nums text-ink">
                  {wishlistTreks.length}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  Saved {wishlistTreks.length === 1 ? 'Trek' : 'Treks'}
                </span>
              </div>
            </div>

            <Link
              href="/treks"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
            >
              <Compass className="h-4 w-4" />
              Explore More
            </Link>
          </div>
        </div>
      </div>

      {/* Delete Error */}
      {removeMutation.isError && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-600">
          <Heart className="h-4 w-4 shrink-0" />
          Unable to remove trek from wishlist. Please try again.
        </div>
      )}

      {/* Subtle Refresh Indicator */}
      {isFetching && !isLoading && (
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted shadow-xs">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" />
          Syncing your saved treks...
        </div>
      )}

      {/* Empty State */}
      {wishlistTreks.length === 0 ? (
        <div className="relative overflow-hidden rounded-2xl border border-dashed border-border bg-surface px-6 py-20 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 ring-8 ring-primary/5">
            <Heart className="h-9 w-9 text-primary" />
          </div>

          <h2 className="mt-6 text-2xl font-bold tracking-tight text-ink">No saved treks yet</h2>

          <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-ink-muted">
            Your next unforgettable summit is waiting. Browse our curated expeditions and tap the
            heart icon to save your favourites right here.
          </p>

          <Link
            href="/treks"
            className="group mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            <Compass className="h-4 w-4" />
            Explore Treks
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      ) : (
        /* Wishlist Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistTreks.map(({ item, trek }) => (
            <TrekCard
              key={item._id}
              trek={trek}
              wishlistItemId={item._id}
              onWishlistRemove={() => handleRemove(item._id)}
              removingWishlist={removingId === item._id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
