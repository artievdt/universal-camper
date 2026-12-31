'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { formatInr, calculateBookingPrice } from '@/lib/pricing';
import type { Trek } from '@/types/domain';

interface DepartureOption {
  id: string;
  label: string;
  date: string;
  price?: number;
  seats?: number;
}

interface TrekDetailActionsProps {
  trek: Trek;
  unitPriceInr: number;
  durationDays: number;
  departures?: DepartureOption[];
}

export function TrekDetailActions({
  trek,
  unitPriceInr,
  durationDays,
  departures = [],
}: TrekDetailActionsProps) {
  const router = useRouter();
  const { isWishlisted, toggle, isMutating } = useWishlist();
  const { addToCart } = useCart();

  const [travellers, setTravellers] = useState(1);
  const [selectedDepId, setSelectedDepId] = useState(departures[0]?.id ?? '');
  const [offloadBackpack, setOffloadBackpack] = useState(false);
  const [packageOption, setPackageOption] = useState<'base-to-base' | 'transit-hub-pickup'>(
    'base-to-base'
  );
  const [busy, setBusy] = useState(false);

  const selectedDep = departures.find((d) => d.id === selectedDepId);
  const effectiveUnitPrice = selectedDep?.price && selectedDep.price > 0 ? selectedDep.price : unitPriceInr;
  const price = calculateBookingPrice({
    unitPriceInr: effectiveUnitPrice > 0 ? effectiveUnitPrice : null,
    travellerCount: travellers,
    durationDays,
    offloadBackpack,
    packageOption,
  });

  const wishlisted = isWishlisted(trek._id);

  const handleAddToBag = async () => {
    setBusy(true);
    try {
      await addToCart(
        {
          trek,
          travellers,
          departureId: selectedDep?.id,
          departureDate: selectedDep?.date,
          unitPriceInr: effectiveUnitPrice,
          durationDays,
          offloadBackpack,
          packageOption,
        },
        true
      );
    } finally {
      setBusy(false);
    }
  };

  const handleBookNow = async () => {
    setBusy(true);
    try {
      await addToCart(
        {
          trek,
          travellers,
          departureId: selectedDep?.id,
          departureDate: selectedDep?.date,
          unitPriceInr: effectiveUnitPrice,
          durationDays,
          offloadBackpack,
          packageOption,
        },
        false
      );
      router.push('/booking');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <span className="block text-xs font-medium text-ink-muted">Per person fee</span>
          <p className="mt-0.5 font-display text-3xl font-bold tabular-nums text-primary">
            {effectiveUnitPrice > 0 ? formatInr(effectiveUnitPrice) : 'On Request'}
          </p>
          {effectiveUnitPrice > 0 && (
            <p className="mt-0.5 text-[11px] text-ink-muted">+ 5% GST calculated at checkout</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => void toggle(trek)}
          disabled={isMutating}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-canvas text-ink transition hover:border-primary"
        >
          <Heart
            className={`h-4 w-4 ${wishlisted ? 'fill-red-600 text-red-600' : 'text-ink-muted'}`}
          />
        </button>
      </div>

      {/* Departure Batch Selector */}
      {departures.length > 0 && (
        <div className="mt-4">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            <span>Select Departure Batch</span>
          </label>
          <select
            value={selectedDepId}
            onChange={(e) => setSelectedDepId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
          >
            {departures.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
                {typeof d.seats === 'number' ? ` (${d.seats} seats left)` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Travellers */}
      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs font-semibold text-ink">Travellers</span>
        <div className="inline-flex items-center rounded-lg border border-border bg-canvas">
          <button
            type="button"
            onClick={() => setTravellers((n) => Math.max(1, n - 1))}
            aria-label="Decrease travellers"
            className="flex h-9 w-9 items-center justify-center text-ink-muted hover:text-ink"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-8 text-center text-sm font-bold tabular-nums text-ink">
            {travellers}
          </span>
          <button
            type="button"
            onClick={() => setTravellers((n) => Math.min(20, n + 1))}
            aria-label="Increase travellers"
            className="flex h-9 w-9 items-center justify-center text-ink-muted hover:text-ink"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Add-ons */}
      <div className="mt-4 space-y-2.5 border-t border-border/70 pt-4 text-xs">
        <label className="flex cursor-pointer items-center justify-between gap-2 text-ink">
          <span>Include transit hub pickup (+₹1,200/person)</span>
          <input
            type="checkbox"
            checked={packageOption === 'transit-hub-pickup'}
            onChange={(e) =>
              setPackageOption(e.target.checked ? 'transit-hub-pickup' : 'base-to-base')
            }
            className="h-4 w-4 accent-primary"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-2 text-ink">
          <span>Backpack offloading (+₹350/day/person)</span>
          <input
            type="checkbox"
            checked={offloadBackpack}
            onChange={(e) => setOffloadBackpack(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
        </label>
      </div>

      {/* Summary */}
      {price.totalAmountInr !== null && (
        <div className="mt-4 space-y-1 border-t border-border/70 pt-3 text-xs">
          <div className="flex justify-between text-ink-muted">
            <span>Subtotal</span>
            <span className="tabular-nums text-ink">{formatInr(price.subtotalInr)}</span>
          </div>
          <div className="flex justify-between text-ink-muted">
            <span>GST (5%)</span>
            <span className="tabular-nums text-ink">{formatInr(price.gstAmountInr)}</span>
          </div>
          <div className="flex justify-between pt-1 font-display text-base font-bold text-ink">
            <span>Total</span>
            <span className="tabular-nums text-primary">{formatInr(price.totalAmountInr)}</span>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          onClick={() => void handleBookNow()}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
        >
          <span>{busy ? 'Preparing...' : 'Book Now'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => void handleAddToBag()}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-canvas px-5 py-3 text-sm font-semibold text-ink transition hover:border-primary hover:text-primary disabled:opacity-60"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Add to Trek Bag</span>
        </button>
      </div>

      <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>UTDB registered operator with certified mountaineering leaders.</span>
      </p>
    </div>
  );
}
