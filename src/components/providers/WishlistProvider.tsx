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
import {
  deleteWishlistItem,
  fetchWishlist,
  getWishlistTrekId,
  toggleWishlist,
  type WishlistItem,
} from '@/lib/services/wishlist.service';
import type { Trek } from '@/types/domain';

interface WishlistContextValue {
  items: WishlistItem[];
  count: number;
  isLoading: boolean;
  isMutating: boolean;
  isWishlisted: (trekId: string) => boolean;
  toggle: (trek: Trek) => Promise<void>;
  removeById: (wishlistId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const hasToken = Boolean(token);

  const { data: items = [], isLoading } = useQuery<WishlistItem[]>({
    queryKey: ['wishlist', hasToken],
    queryFn: () => fetchWishlist(token),
    staleTime: 60 * 1000,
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
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (wishlistId: string) => deleteWishlistItem(wishlistId, token),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  const isWishlisted = useCallback(
    (trekId: string) => items.some((item) => getWishlistTrekId(item) === trekId),
    [items]
  );

  const toggle = useCallback(
    async (trek: Trek) => {
      const nextStatus = !isWishlisted(trek._id);
      await toggleMutation.mutateAsync({ trek, nextStatus });
    },
    [isWishlisted, toggleMutation]
  );

  const removeById = useCallback(
    async (wishlistId: string) => {
      await removeMutation.mutateAsync(wishlistId);
    },
    [removeMutation]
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
