'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { GST_RATE, OFFLOAD_FEE_PER_DAY_INR } from '@/lib/pricing';
import {
  addCartItem,
  clearCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
  type AddToCartInput,
  type CartItem,
} from '@/lib/services/cart.service';

interface CartActionOptions {
  silent?: boolean;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  travellerTotal: number;
  subtotalInr: number;
  gstAmountInr: number;
  totalInr: number;
  isLoading: boolean;
  isMutating: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (input: AddToCartInput, openAfterAdd?: boolean, options?: CartActionOptions) => Promise<void>;
  updateItem: (
    id: string,
    patch: Partial<Pick<CartItem, 'travellers' | 'offloadBackpack' | 'packageOption' | 'departureDate' | 'departureId'>>,
    options?: CartActionOptions
  ) => Promise<void>;
  removeItem: (id: string, options?: CartActionOptions) => Promise<void>;
  clearAll: (options?: CartActionOptions) => Promise<void>;
  isInCart: (trekId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const { showToast } = useToast();
  const hasToken = Boolean(token);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { data: items = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ['cart', hasToken],
    queryFn: () => fetchCart(token),
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
  });

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['cart'] });
  }, [queryClient]);

  const addMutation = useMutation({
    mutationFn: (input: AddToCartInput) => addCartItem(input, token),
    onSuccess: (next) => {
      queryClient.setQueryData(['cart', hasToken], next);
    },
    onError: () => {
      showToast({
        title: 'Trek Bag',
        message: 'Could not add trek to your bag. Please try again.',
        variant: 'error',
      });
    },
    onSettled: () => void invalidate(),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Pick<CartItem, 'travellers' | 'offloadBackpack' | 'packageOption' | 'departureDate' | 'departureId'>>;
    }) => updateCartItem(id, patch, token),
    onSuccess: (next) => {
      queryClient.setQueryData(['cart', hasToken], next);
    },
    onError: () => {
      showToast({
        title: 'Trek Bag',
        message: 'Could not update your Trek Bag. Please try again.',
        variant: 'error',
      });
    },
    onSettled: () => void invalidate(),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeCartItem(id, token),
    onSuccess: (next) => {
      queryClient.setQueryData(['cart', hasToken], next);
    },
    onError: () => {
      showToast({
        title: 'Trek Bag',
        message: 'Could not remove trek from your bag.',
        variant: 'error',
      });
    },
    onSettled: () => void invalidate(),
  });

  const clearMutation = useMutation({
    mutationFn: () => clearCart(token),
    onSuccess: (next) => {
      queryClient.setQueryData(['cart', hasToken], next);
    },
    onSettled: () => void invalidate(),
  });

  const totals = useMemo(() => {
    const subtotalInr = items.reduce((sum, item) => {
      const base = item.unitPriceInr * item.travellers;
      const offload = item.offloadBackpack
        ? OFFLOAD_FEE_PER_DAY_INR * Math.max(1, item.durationDays - 1) * item.travellers
        : 0;
      const pickup = item.packageOption === 'transit-hub-pickup' ? 1200 * item.travellers : 0;
      return sum + base + offload + pickup;
    }, 0);
    const gstAmountInr = Math.round(subtotalInr * GST_RATE);
    return {
      subtotalInr,
      gstAmountInr,
      totalInr: subtotalInr + gstAmountInr,
      travellerTotal: items.reduce((sum, i) => sum + i.travellers, 0),
    };
  }, [items]);

  const addToCart = useCallback(
    async (input: AddToCartInput, openAfterAdd = true, options?: CartActionOptions) => {
      const alreadyInCart = items.some((i) => i.trekId === input.trek._id);
      await addMutation.mutateAsync(input);
      if (!options?.silent) {
        showToast({
          title: alreadyInCart ? 'Trek Bag Updated' : 'Added to Trek Bag',
          message: alreadyInCart
            ? `Updated travellers for ${input.trek.name} in your bag.`
            : `${input.trek.name} added to your Trek Bag.`,
          variant: 'success',
        });
      }
      if (openAfterAdd) {
        setIsDrawerOpen(true);
      }
    },
    [addMutation, items, showToast]
  );

  const updateItem = useCallback(
    async (
      id: string,
      patch: Partial<Pick<CartItem, 'travellers' | 'offloadBackpack' | 'packageOption' | 'departureDate' | 'departureId'>>,
      options?: CartActionOptions
    ) => {
      const target = items.find((item) => item.id === id);
      await updateMutation.mutateAsync({ id, patch });
      if (!options?.silent) {
        showToast({
          title: 'Trek Bag Updated',
          message: target ? `Updated options for ${target.trekName}.` : 'Trek Bag updated.',
          variant: 'info',
          durationMs: 2200,
        });
      }
    },
    [items, updateMutation, showToast]
  );

  const removeItem = useCallback(
    async (id: string, options?: CartActionOptions) => {
      const target = items.find((item) => item.id === id);
      await removeMutation.mutateAsync(id);
      if (!options?.silent) {
        showToast({
          title: 'Removed from Bag',
          message: target
            ? `${target.trekName} removed from your Trek Bag.`
            : 'Trek removed from your Trek Bag.',
          variant: 'info',
        });
      }
    },
    [items, removeMutation, showToast]
  );

  const clearAll = useCallback(
    async (options?: CartActionOptions) => {
      await clearMutation.mutateAsync();
      if (!options?.silent) {
        showToast({
          title: 'Bag Cleared',
          message: 'All treks were removed from your Trek Bag.',
          variant: 'info',
        });
      }
    },
    [clearMutation, showToast]
  );

  const isInCart = useCallback(
    (trekId: string) => items.some((i) => i.trekId === trekId),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.length,
      travellerTotal: totals.travellerTotal,
      subtotalInr: totals.subtotalInr,
      gstAmountInr: totals.gstAmountInr,
      totalInr: totals.totalInr,
      isLoading,
      isMutating:
        addMutation.isPending ||
        updateMutation.isPending ||
        removeMutation.isPending ||
        clearMutation.isPending,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addToCart,
      updateItem,
      removeItem,
      clearAll,
      isInCart,
    }),
    [
      items,
      totals,
      isLoading,
      addMutation.isPending,
      updateMutation.isPending,
      removeMutation.isPending,
      clearMutation.isPending,
      isDrawerOpen,
      addToCart,
      updateItem,
      removeItem,
      clearAll,
      isInCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
