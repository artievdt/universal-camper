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
  addToCart: (input: AddToCartInput, openAfterAdd?: boolean) => Promise<void>;
  updateItem: (
    id: string,
    patch: Partial<Pick<CartItem, 'travellers' | 'offloadBackpack' | 'packageOption' | 'departureDate' | 'departureId'>>
  ) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  isInCart: (trekId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { token } = useAuth();
  const hasToken = Boolean(token);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { data: items = [], isLoading } = useQuery<CartItem[]>({
    queryKey: ['cart', hasToken],
    queryFn: () => fetchCart(token),
    staleTime: 60 * 1000,
  });

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['cart'] });
  }, [queryClient]);

  const addMutation = useMutation({
    mutationFn: (input: AddToCartInput) => addCartItem(input, token),
    onSuccess: (next) => {
      queryClient.setQueryData(['cart', hasToken], next);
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
    onSettled: () => void invalidate(),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeCartItem(id, token),
    onSuccess: (next) => {
      queryClient.setQueryData(['cart', hasToken], next);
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
    async (input: AddToCartInput, openAfterAdd = true) => {
      await addMutation.mutateAsync(input);
      if (openAfterAdd) {
        setIsDrawerOpen(true);
      }
    },
    [addMutation]
  );

  const updateItem = useCallback(
    async (
      id: string,
      patch: Partial<Pick<CartItem, 'travellers' | 'offloadBackpack' | 'packageOption' | 'departureDate' | 'departureId'>>
    ) => {
      await updateMutation.mutateAsync({ id, patch });
    },
    [updateMutation]
  );

  const removeItem = useCallback(
    async (id: string) => {
      await removeMutation.mutateAsync(id);
    },
    [removeMutation]
  );

  const clearAll = useCallback(async () => {
    await clearMutation.mutateAsync();
  }, [clearMutation]);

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
