'use client';

import Link from 'next/link';
import { ArrowRight, Minus, Mountain, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { SafeImage } from '@/components/common/SafeImage';
import { useCart } from '@/components/providers/CartProvider';
import { formatDifficultyLabel, getImageUrl } from '@/lib/helper';
import { formatInr } from '@/lib/pricing';

export function CartDrawer() {
  const {
    items,
    subtotalInr,
    gstAmountInr,
    totalInr,
    isDrawerOpen,
    closeDrawer,
    updateItem,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Trek booking bag"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-bold text-ink">Your Trek Bag</h2>
            <span className="text-xs font-medium text-ink-muted tabular-nums">
              ({items.length})
            </span>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close trek bag"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-ink-muted transition hover:border-primary hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-primary">
                <Mountain className="h-7 w-7" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-ink">Your bag is empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-ink-muted">
                Add a Himalayan trek or expedition to compare dates, adjust travellers, and reserve seats.
              </p>
              <Link
                href="/treks"
                onClick={closeDrawer}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Explore Treks
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => {
                const img = getImageUrl(item.thumbnail);
                return (
                  <li key={item.id} className="flex gap-3.5 py-4">
                    <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                      {img ? (
                        <SafeImage
                          src={img}
                          alt={item.trekName}
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary/40">
                          <Mountain className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/treks/${item.trekSlug}?${item.trekId}`}
                          onClick={closeDrawer}
                          className="line-clamp-2 text-sm font-bold text-ink hover:text-primary"
                        >
                          {item.trekName}
                        </Link>
                        <button
                          type="button"
                          onClick={() => void removeItem(item.id)}
                          aria-label={`Remove ${item.trekName} from bag`}
                          className="shrink-0 p-1 text-ink-muted transition hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-xs text-ink-muted">
                        {[
                          item.stateLabel,
                          item.grade ? formatDifficultyLabel(item.grade) : '',
                          item.departureDate,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-border bg-canvas">
                          <button
                            type="button"
                            onClick={() =>
                              void updateItem(item.id, {
                                travellers: Math.max(1, item.travellers - 1),
                              })
                            }
                            aria-label="Decrease travellers"
                            className="flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-bold tabular-nums text-ink">
                            {item.travellers}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void updateItem(item.id, {
                                travellers: Math.min(20, item.travellers + 1),
                              })
                            }
                            aria-label="Increase travellers"
                            className="flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-display text-sm font-bold tabular-nums text-primary">
                          {item.unitPriceInr > 0
                            ? formatInr(item.unitPriceInr * item.travellers)
                            : 'On Request'}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-canvas/60 px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="tabular-nums text-ink">
                  {subtotalInr > 0 ? formatInr(subtotalInr) : 'On Request'}
                </span>
              </div>
              {gstAmountInr > 0 && (
                <div className="flex justify-between text-ink-muted">
                  <span>GST (5%)</span>
                  <span className="tabular-nums text-ink">{formatInr(gstAmountInr)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 font-display text-base font-bold text-ink">
                <span>Estimated Total</span>
                <span className="tabular-nums text-primary">
                  {totalInr > 0 ? formatInr(totalInr) : 'On Request'}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-primary hover:text-primary"
              >
                View Full Bag
              </Link>
              <Link
                href="/booking"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Checkout
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
