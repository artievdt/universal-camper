'use client';

import Link from 'next/link';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { InfiniteScrollSentinel } from '@/components/common/InfiniteScrollSentinel';
import { SafeImage } from '@/components/common/SafeImage';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { buildTrekHref, formatDifficultyLabel, getImageUrl } from '@/lib/helper';
import { formatInr } from '@/lib/pricing';
import {
  fetchWishlistPaginated,
  getWishlistTrek,
  type WishlistItem,
} from '@/lib/services/wishlist.service';
import type { Trek } from '@/types/domain';

const PAGE_LIMIT = 12;
const FALLBACK_IMG = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

export default function WishlistPage() {
  const { user, token } = useAuth();
  const { items: localItems, removeById } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const {
    data,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['wishlist-page', Boolean(token)],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      fetchWishlistPaginated({ page: pageParam, limit: PAGE_LIMIT }, token),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
  });

  const displayItems: WishlistItem[] = token
    ? data?.pages.flatMap((p) => p.items) ?? localItems
    : localItems;

  const handleMoveToBag = async (item: WishlistItem, trek: Trek) => {
    await addToCart({ trek, travellers: 1 }, true, { silent: true });
    await removeById(item._id, { silent: true });
    showToast({
      title: 'Moved to Bag',
      message: `${trek.name} moved from wishlist to your Trek Bag.`,
      variant: 'success',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Saved Expeditions
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">My Wishlist</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {displayItems.length} saved {displayItems.length === 1 ? 'trek' : 'treks'}
          </p>
        </div>

        <Link href="/treks" className="text-sm font-semibold text-primary hover:underline">
          Explore More Treks →
        </Link>
      </div>

      {!user && displayItems.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-5 py-3.5 text-sm">
          <p className="text-ink-muted">
            Saved locally on this device. Sign in to sync your wishlist across all your devices.
          </p>
          <Link
            href="/login?next=/wishlist"
            className="font-semibold text-primary hover:underline whitespace-nowrap"
          >
            Sign In to Sync →
          </Link>
        </div>
      )}

      {isLoading && displayItems.length === 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface-muted" />
          ))}
        </div>
      ) : displayItems.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-primary/60" />
          <h2 className="mt-4 font-display text-xl font-bold text-ink">Your wishlist is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Tap the heart icon on any Himalayan trek to save it here and compare itineraries later.
          </p>
          <Link
            href="/treks"
            className="mt-6 inline-flex rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Discover Treks
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayItems.map((item) => {
              const trek = getWishlistTrek(item);
              const trekId = trek?._id ?? (typeof item.trekId === 'string' ? item.trekId : item._id);
              const name = trek?.name ?? 'Saved Trek';
              const slug = trek?.slugUrl ?? trek?.slug ?? trekId;
              const img = getImageUrl(trek?.thumbnail || trek?.heroImage) || FALLBACK_IMG;
              const difficulty = formatDifficultyLabel(trek?.grade);
              const price = Number(trek?.price ?? trek?.startingPriceInr ?? 0);

              return (
                <article
                  key={item._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
                >
                  <Link
                    href={buildTrekHref({ slug, _id: trekId })}
                    className="relative aspect-[16/10] overflow-hidden bg-surface-muted"
                  >
                    <SafeImage
                      src={img}
                      alt={name}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs text-ink-muted">
                        {[trek?.stateId || trek?.region, difficulty ? `Difficulty: ${difficulty}` : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <Link
                        href={buildTrekHref({ slug, _id: trekId })}
                        className="mt-1 block font-display text-lg font-bold text-ink hover:text-primary"
                      >
                        {name}
                      </Link>
                      <p className="mt-2 font-display text-lg font-bold tabular-nums text-primary">
                        {price > 0 ? formatInr(price) : 'Price on Request'}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-border/70 pt-4">
                      {trek && (
                        <button
                          type="button"
                          onClick={() => void handleMoveToBag(item, trek)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>Move to Bag</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void removeById(item._id)}
                        aria-label={`Remove ${name} from wishlist`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-ink-muted transition hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {token && (
            <InfiniteScrollSentinel
              hasNextPage={Boolean(hasNextPage)}
              isFetchingNextPage={isFetchingNextPage}
              isError={isFetchNextPageError}
              onLoadMore={() => void fetchNextPage()}
              loadedCount={displayItems.length}
              label="saved treks"
            />
          )}
        </>
      )}
    </div>
  );
}
