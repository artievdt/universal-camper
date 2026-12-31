'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Heart, MapPin } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/components/providers/AuthProvider';
import { getImageUrl } from '@/lib/helper';
import { formatInr } from '@/lib/pricing';
import type { Trek } from '@/types/domain';
import {
  fetchWishlist,
  toggleWishlist,
  getWishlistTrekId,
  type WishlistItem,
} from '@/lib/services/wishlist.service';

interface TrekCardProps {
  trek: Trek;
  wishlistItemId?: string;
  onWishlistRemove?: () => void;
  removingWishlist?: boolean;
}

export function TrekCard({
  trek,
  wishlistItemId,
  onWishlistRemove,
  removingWishlist = false,
}: TrekCardProps) {
  const queryClient = useQueryClient();
  const { token, isLoading: isAuthLoading } = useAuth();
  const [fallbackImageUrl, setFallbackImageUrl] = useState<string | null>(null);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const isWishlistPage = Boolean(wishlistItemId);
  const hasToken = Boolean(token);

  const { data: wishlist = [], isLoading: isWishlistLoading } = useQuery<WishlistItem[]>({
    queryKey: ['wishlist', hasToken],
    queryFn: () => fetchWishlist(token),
    staleTime: 60 * 1000,
    enabled: !isWishlistPage && !isAuthLoading,
  });

  const isWishlisted = isWishlistPage
    ? true
    : wishlist.some((item) => getWishlistTrekId(item) === trek._id);

  const wishlistMutation = useMutation({
    mutationFn: (status: boolean) =>
      toggleWishlist(
        {
          trekId: trek._id,
          status,
          trek,
        },
        token
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['wishlist'],
      });
    },
  });

  const handleWishlistClick = () => {
    if (isWishlistPage) {
      onWishlistRemove?.();
      return;
    }

    if (wishlistMutation.isPending || isWishlistLoading || isAuthLoading) {
      return;
    }

    wishlistMutation.mutate(!isWishlisted);
  };

  const getHighlight = (keys: string[]) =>
    trek.highlights
      ?.find((item) => keys.some((key) => item.key?.toLowerCase() === key.toLowerCase()))
      ?.value?.trim() || '';

  const duration = getHighlight(['Days', 'Duration']);
  const altitude = getHighlight(['Height', 'Max Altitude']);

  const description = trek.shortDescription?.trim() || trek.longDescription?.trim() || '';

  const location = trek.stateId?.trim() || '';
  const country = trek.countryId?.trim() || '';
  const grade = trek.grade?.trim() || '';
  const badge = trek.badge?.trim() || '';

  const price = trek.price;
  const trekHref = `/treks/${trek.slugUrl}?${trek._id}`;

  const details = [duration ? `${duration} Days` : '', altitude, grade].filter(Boolean);

  const imageSrc = getImageUrl(trek.thumbnail);
  const useFallbackImg = Boolean(imageSrc) && fallbackImageUrl === imageSrc;
  const showNoImage = !imageSrc || failedImageUrl === imageSrc;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition hover:border-primary/40 hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <Link
          href={trekHref}
          className="absolute inset-0"
          aria-label={`View ${trek.name || 'trek'} details`}
        >
          {showNoImage ? (
            <div className="flex h-full w-full items-center justify-center text-sm text-ink-muted">
              No image available
            </div>
          ) : useFallbackImg ? (
            <img
              src={imageSrc}
              alt={trek.name || 'Trek image'}
              loading="lazy"
              decoding="async"
              onError={() => setFailedImageUrl(imageSrc)}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <Image
              src={imageSrc}
              alt={trek.name || 'Trek image'}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
              quality={75}
              onError={() => setFallbackImageUrl(imageSrc)}
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          )}
        </Link>

        {/* Trek Badge */}
        {badge && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">
            {badge}
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlistClick}
          disabled={
            isWishlistPage
              ? removingWishlist
              : wishlistMutation.isPending || isWishlistLoading || isAuthLoading
          }
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={isWishlisted}
          title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full   text-ink  transition hover:scale-105 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {wishlistMutation.isPending || removingWishlist ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
          ) : (
            <Heart
              className={`h-5 w-5 transition ${
                isWishlisted ? 'text-red-600 fill-red-600' : 'text-ink'
              }`}
            />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {(location || country) && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            {location && <span>{location}</span>}
            {location && country && <span>·</span>}
            {country && <span>{country}</span>}
          </div>
        )}

        {trek.name && (
          <h3 className="mt-2 text-lg font-bold leading-snug text-ink transition group-hover:text-primary">
            {trek.name}
          </h3>
        )}

        {description && (
          <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-ink-muted">
            {description}
          </p>
        )}

        {details.length > 0 && (
          <p className="mt-3 flex flex-wrap items-center gap-1.5 pb-2 text-xs font-medium text-ink-muted">
            {details.map((detail, index) => (
              <span key={`${detail}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 && <span>·</span>}
                <span className="capitalize">{detail}</span>
              </span>
            ))}
          </p>
        )}

        {/* Price and Actions */}
        <div className="mt-auto flex items-end justify-between border-t border-border/80 pt-4">
          <div className="mt-1">
            <span className="block text-[11px] uppercase tracking-wider text-ink-muted">
              Starting Tariff
            </span>
            <span className="font-display text-lg font-bold tabular-nums text-primary">
              {formatInr(Number(price))}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={trekHref}
              className="inline-flex w-20 items-center justify-center gap-1 rounded-lg border border-border py-3 text-center text-xs font-semibold text-ink transition hover:bg-surface-muted"
            >
              View
            </Link>

            <Link
              href={trekHref}
              className="inline-flex items-center gap-1 rounded-lg bg-primary p-3 text-xs font-semibold text-white transition hover:bg-primary-hover"
            >
              Book Now
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Wishlist Error */}
        {wishlistMutation.isError && (
          <p className="mt-2 text-xs font-medium text-red-500">
            Unable to update wishlist. Please try again.
          </p>
        )}
      </div>
    </article>
  );
}
