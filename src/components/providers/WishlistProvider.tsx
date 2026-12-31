'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import {
  deleteWishlistItem,
  fetchWishlist,
  getWishlistTrek,
  getWishlistTrekId,
  toggleWishlist,
  type WishlistItem,
} from '@/lib/services/wishlist.service';
import type { Trek } from '@/types/domain';

interface WishlistActionOptions {
  silent?: boolean;
}

interface WishlistContextValue {
  items: WishlistItem[];
  count: number;
  isLoading: boolean;
  isMutating: boolean;
  isWishlisted: (trekId: string) => boolean;
  toggle: (trek: Trek, options?: WishlistActionOptions) => Promise<void>;
  removeById: (wishlistId: string, options?: WishlistActionOptions) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { showToast } = useToast();
  const hasToken = Boolean(token);

  const { data: items = [], isLoading } = useQuery<WishlistItem[]>({
    queryKey: ['wishlist', hasToken],
    queryFn: () => fetchWishlist(token),
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ trek, nextStatus }: { trek: Trek; nextStatus: boolean }) =>
      toggleWishlist({ trekId: trek._id, status: nextStatus, trek }, token),
    onMutate: async ({ trek, nextStatus }) => {
      await queryClient.cancelQueries({ queryKey: ['wishlist', hasToken] });
      const prev = queryClient.getQueryData<WishlistItem[]>(['wishlist', hasToken]) ?? [];
      const filtered = prev.filter((item) => getWishlistTrekId(item) !== trek._id);
      const optimistic = nextStatus
        ? [{ _id: `local-${trek._id}`, trekId: trek, status: true }, ...filtered]
        : filtered;
      queryClient.setQueryData(['wishlist', hasToken], optimistic);
      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) {
        queryClient.setQueryData(['wishlist', hasToken], context.prev);
      }
      showToast({
        title: 'Wishlist',
        message: 'Could not update your wishlist. Please try again.',
        variant: 'error',
      });
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (wishlistId: string) => deleteWishlistItem(wishlistId, token),
    onError: () => {
      showToast({
        title: 'Wishlist',
        message: 'Could not remove item from your wishlist.',
        variant: 'error',
      });
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const isWishlisted = useCallback(
    (trekId: string) => items.some((item) => getWishlistTrekId(item) === trekId),
    [items]
  );

  const toggle = useCallback(
    async (trek: Trek, options?: WishlistActionOptions) => {
      const nextStatus = !isWishlisted(trek._id);
      await toggleMutation.mutateAsync({ trek, nextStatus });
      if (!options?.silent) {
        showToast({
          title: nextStatus ? 'Saved to Wishlist' : 'Removed from Wishlist',
          message: nextStatus
            ? `${trek.name} has been added to your wishlist.`
            : `${trek.name} has been removed from your wishlist.`,
          variant: nextStatus ? 'success' : 'info',
        });
      }
    },
    [isWishlisted, toggleMutation, showToast]
  );

  const removeById = useCallback(
    async (wishlistId: string, options?: WishlistActionOptions) => {
      const target = items.find((item) => item._id === wishlistId);
      const trekName = target ? getWishlistTrek(target)?.name : undefined;
      await removeMutation.mutateAsync(wishlistId);
      if (!options?.silent) {
        showToast({
          title: 'Removed from Wishlist',
          message: trekName
            ? `${trekName} removed from your wishlist.`
            : 'Trek removed from your wishlist.',
          variant: 'info',
        });
      }
    },
    [items, removeMutation, showToast]
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      count: items.length,
      isLoading,
      isMutating: toggleMutation.isPending || removeMutation.isPending,
      isWishlisted,
      toggle,
      removeById,
    }),
    [items, isLoading, toggleMutation.isPending, removeMutation.isPending, isWishlisted, toggle, removeById]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used inside WishlistProvider');
  }
  return ctx;
}
