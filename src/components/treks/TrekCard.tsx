'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Heart, Mountain, ShoppingBag } from 'lucide-react';
import { SafeImage } from '@/components/common/SafeImage';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { buildTrekHref, formatDifficultyLabel, getImageUrl } from '@/lib/helper';
import { formatInr } from '@/lib/pricing';
import { parseDurationDays, resolveTrekPrice } from '@/lib/services/cart.service';
import type { Trek } from '@/types/domain';

interface TrekCardProps {
  trek: Trek;
  wishlistItemId?: string;
  onWishlistRemove?: () => void;
  removingWishlist?: boolean;
  showMoveToBag?: boolean;
}

export function TrekCard({
  trek,
  wishlistItemId,
  onWishlistRemove,
  removingWishlist = false,
  showMoveToBag = false,
}: TrekCardProps) {
  const { isWishlisted, toggle, isMutating } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const { showToast } = useToast();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [addingToBag, setAddingToBag] = useState(false);

  const isWishlistPage = Boolean(wishlistItemId);
  const wishlisted = isWishlistPage ? true : isWishlisted(trek._id);
  const inCart = isInCart(trek._id);

  const getHighlight = (keys: string[]) =>
    trek.highlights
      ?.find((item) => keys.some((key) => item.key?.toLowerCase() === key.toLowerCase()))
      ?.value?.trim() || '';

  const durationLabel = getHighlight(['Days', 'Duration']);
  const altitudeLabel = getHighlight(['Height', 'Max Altitude', 'Altitude']);
  const regionLabel = trek.stateId?.trim() || trek.region?.trim() || '';
  const difficultyLabel = formatDifficultyLabel(trek.grade);
  const description = trek.shortDescription?.trim() || trek.longDescription?.trim() || '';
  const numericPrice = resolveTrekPrice(trek);
  const trekHref = buildTrekHref(trek);
  const imageSrc = getImageUrl(trek.thumbnail || trek.heroImage);
  const showImage = Boolean(imageSrc) && failedSrc !== imageSrc;

  const metaParts = [
    regionLabel,
    durationLabel ? `${durationLabel} Days`.replace(/Days\s+Days/i, 'Days') : '',
    altitudeLabel,
    difficultyLabel ? `Difficulty: ${difficultyLabel}` : '',
  ].filter(Boolean);

  const handleWishlistClick = async () => {
    if (isWishlistPage) {
      onWishlistRemove?.();
      return;
    }
    await toggle(trek);
  };

  const handleAddToCart = async () => {
    if (addingToBag) return;
    setAddingToBag(true);
    try {
      const moving = isWishlistPage && showMoveToBag && Boolean(onWishlistRemove);
      await addToCart(
        {
          trek,
          travellers: 1,
          unitPriceInr: numericPrice,
          durationDays: parseDurationDays(trek),
        },
        true,
        { silent: moving }
      );
      if (moving) {
        onWishlistRemove?.();
        showToast({
          title: 'Moved to Bag',
          message: `${trek.name} moved from wishlist to your Trek Bag.`,
          variant: 'success',
        });
      }
    } finally {
      setAddingToBag(false);
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <Link
          href={trekHref}
          className="relative block h-full w-full"
          aria-label={`View ${trek.name || 'trek'} itinerary and details`}
        >
          {showImage ? (
            <SafeImage
              src={imageSrc}
              alt={`${trek.name || 'Himalayan Trek'} ${regionLabel ? `in ${regionLabel}` : ''}`.trim()}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              onError={() => setFailedSrc(imageSrc)}
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-primary/15 via-surface-muted to-secondary-light/40 px-4 text-center">
              <Mountain className="h-9 w-9 text-primary/50" />
              <span className="mt-2 font-display text-sm font-semibold text-primary/80">
                {trek.name || 'Himalayan Expedition'}
              </span>
            </div>
          )}
        </Link>

        {trek.badge?.trim() && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-primary-dark/80 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
            {trek.badge.trim()}
          </span>
        )}

        <button
          type="button"
          onClick={() => void handleWishlistClick()}
          disabled={isWishlistPage ? removingWishlist : isMutating}
          aria-label={wishlisted ? `Remove ${trek.name} from wishlist` : `Save ${trek.name} to wishlist`}
          aria-pressed={wishlisted}
          title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur-xs transition hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {removingWishlist ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
          ) : (
            <Heart
              className={`h-[18px] w-[18px] transition-colors ${
                wishlisted ? 'fill-red-600 text-red-600' : 'text-ink'
              }`}
            />
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {metaParts.length > 0 && (
          <p className="text-xs font-medium text-ink-muted">{metaParts.join(' · ')}</p>
        )}

        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-ink">
          <Link href={trekHref} className="transition hover:text-primary">
            {trek.name}
          </Link>
        </h3>

        {description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
            {description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/70 pt-4">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-ink-muted">
              Per person tariff
            </span>
            <span className="font-display text-lg font-bold tabular-nums text-primary">
              {numericPrice > 0 ? formatInr(numericPrice) : 'On Request'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void handleAddToCart()}
              disabled={addingToBag}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                inCart
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border bg-surface text-ink hover:border-primary hover:text-primary'
              }`}
            >
              {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
              <span>{showMoveToBag ? 'Move to Bag' : inCart ? 'In Bag' : 'Add'}</span>
            </button>

            <Link
              href={trekHref}
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover whitespace-nowrap shrink-0"
            >
              View Trek
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
