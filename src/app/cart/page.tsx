'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { SafeImage } from '@/components/common/SafeImage';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { buildTrekHref, formatDifficultyLabel, getImageUrl } from '@/lib/helper';
import { formatInr, OFFLOAD_FEE_PER_DAY_INR } from '@/lib/pricing';
import type { Trek } from '@/types/domain';

const FALLBACK_IMG = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

export default function CartPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    items,
    subtotalInr,
    gstAmountInr,
    totalInr,
    travellerTotal,
    updateItem,
    removeItem,
    clearAll,
    isMutating,
  } = useCart();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();

  const handleMoveToWishlist = async (item: (typeof items)[number]) => {
    if (!isWishlisted(item.trekId)) {
      const pseudoTrek: Trek = {
        _id: item.trekId,
        name: item.trekName,
        slug: item.trekSlug,
        slugUrl: item.trekSlug,
        countryId: 'India',
        stateId: item.stateLabel,
        region: item.stateLabel,
        grade: item.grade,
        difficulty: item.grade,
        thumbnail: item.thumbnail,
        heroImage: item.thumbnail,
        price: item.unitPriceInr || null,
        startingPriceInr: (item.unitPriceInr || null) as null,
        highlights: [{ key: 'Days', value: `${item.durationDays} Days` }],
        status: true,
      } as unknown as Trek;
      await toggleWishlist(pseudoTrek, { silent: true });
    }
    await removeItem(item.id, { silent: true });
    showToast({
      title: 'Saved for Later',
      message: `${item.trekName} moved from Trek Bag to your wishlist.`,
      variant: 'success',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Expedition Checkout
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">Your Trek Bag</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {items.length === 0
              ? 'No treks added yet.'
              : `${items.length} ${items.length === 1 ? 'trek' : 'treks'} · ${travellerTotal} ${travellerTotal === 1 ? 'traveller' : 'travellers'}`}
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => void clearAll()}
            disabled={isMutating}
            className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
          >
            Clear Bag
          </button>
        )}
      </div>

      {!user && items.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-5 py-3.5 text-sm">
          <p className="text-ink-muted">
            You’re shopping as a guest. Sign in to sync your Trek Bag across devices and access past
            bookings.
          </p>
          <Link
            href="/login?next=/cart"
            className="font-semibold text-primary hover:underline whitespace-nowrap"
          >
            Sign In →
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-primary/60" />
          <h2 className="mt-4 font-display text-xl font-bold text-ink">Your Trek Bag is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Browse guided Himalayan treks, pick your batch and add-ons, or move saved favorites from
            your wishlist.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/treks"
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Explore Treks
            </Link>
            <Link
              href="/wishlist"
              className="rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
            >
              View Wishlist
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => {
              const difficulty = formatDifficultyLabel(item.grade);
              const img = getImageUrl(item.thumbnail) || FALLBACK_IMG;
              const lineBase = item.unitPriceInr * item.travellers;
              const lineOffload = item.offloadBackpack
                ? OFFLOAD_FEE_PER_DAY_INR * Math.max(1, item.durationDays - 1) * item.travellers
                : 0;
              const linePickup =
                item.packageOption === 'transit-hub-pickup' ? 1200 * item.travellers : 0;
              const lineTotal = lineBase + lineOffload + linePickup;

              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 sm:flex-row"
                >
                  <Link
                    href={buildTrekHref({ slug: item.trekSlug, _id: item.trekId })}
                    className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-surface-muted sm:aspect-[4/3] sm:w-44"
                  >
                    <SafeImage
                      src={img}
                      alt={item.trekName}
                      sizes="(max-width: 640px) 100vw, 176px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={buildTrekHref({ slug: item.trekSlug, _id: item.trekId })}
                            className="font-display text-lg font-bold text-ink hover:text-primary"
                          >
                            {item.trekName}
                          </Link>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {[
                              item.stateLabel,
                              `${item.durationDays} Days`,
                              difficulty ? `Difficulty: ${difficulty}` : '',
                              item.departureDate ? `Batch: ${item.departureDate}` : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>

                        <p className="font-display text-lg font-bold tabular-nums text-primary">
                          {lineTotal > 0 ? formatInr(lineTotal) : 'On Request'}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-muted">
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={item.packageOption === 'transit-hub-pickup'}
                            onChange={(e) =>
                              void updateItem(item.id, {
                                packageOption: e.target.checked
                                  ? 'transit-hub-pickup'
                                  : 'base-to-base',
                              })
                            }
                            className="h-4 w-4 accent-primary"
                          />
                          <span>Transit pickup (+₹1,200/person)</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={item.offloadBackpack}
                            onChange={(e) =>
                              void updateItem(item.id, { offloadBackpack: e.target.checked })
                            }
                            className="h-4 w-4 accent-primary"
                          />
                          <span>Backpack offloading (+₹350/day/person)</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-ink-muted">Travellers</span>
                        <div className="inline-flex items-center rounded-lg border border-border bg-canvas">
                          <button
                            type="button"
                            onClick={() =>
                              void updateItem(item.id, { travellers: item.travellers - 1 })
                            }
                            disabled={item.travellers <= 1}
                            aria-label="Decrease travellers"
                            className="flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-bold tabular-nums text-ink">
                            {item.travellers}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void updateItem(item.id, { travellers: item.travellers + 1 })
                            }
                            aria-label="Increase travellers"
                            className="flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => void handleMoveToWishlist(item)}
                          className="inline-flex items-center gap-1 text-ink-muted hover:text-primary"
                        >
                          <Heart className="h-3.5 w-3.5" />
                          <span>Save for Later</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void removeItem(item.id)}
                          className="inline-flex items-center gap-1 text-red-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6">
              <h2 className="font-display text-lg font-bold text-ink">Price Summary</h2>

              <dl className="mt-5 space-y-3 border-b border-border pb-4 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <dt>Subtotal ({travellerTotal} {travellerTotal === 1 ? 'traveller' : 'travellers'})</dt>
                  <dd className="font-medium tabular-nums text-ink">{formatInr(subtotalInr)}</dd>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <dt>GST (5%)</dt>
                  <dd className="font-medium tabular-nums text-ink">{formatInr(gstAmountInr)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-display text-base font-bold text-ink">Estimated Total</span>
                <span className="font-display text-2xl font-bold tabular-nums text-primary">
                  {formatInr(totalInr)}
                </span>
              </div>

              <Link
                href="/booking"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                <span>Free batch transfer up to 15 days before departure.</span>
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
