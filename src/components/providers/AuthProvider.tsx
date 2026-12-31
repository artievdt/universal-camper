'use client';

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/providers/ToastProvider';
import {
  fetchCurrentProfile,
  loginCustomer,
  logoutAccount,
  signupCustomer,
  updateCustomerProfile,
  type LoginPayload,
  type SignupPayload,
  type UpdateProfilePayload,
} from '@/lib/services/auth.service';
import { fetchMyBookings } from '@/lib/services/booking.service';
import { syncGuestCartToServer } from '@/lib/services/cart.service';
import { syncGuestWishlistToServer } from '@/lib/services/wishlist.service';
import type { BookingRecord, UserProfile } from '@/types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  bookings: BookingRecord[];
  token: string | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<UserProfile>;
  signup: (payload: SignupPayload) => Promise<{ message: string; signedIn: boolean }>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<UserProfile>;
  refreshSession: (overrideToken?: string | null) => Promise<void>;
  setAuthenticatedSession: (user: UserProfile, token: string) => Promise<void>;
  logout: () => Promise<void>;
  getAuthHeaders: () => HeadersInit;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getAuthHeaders = useCallback((): HeadersInit => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  const refreshSession = useCallback(
    async (overrideToken?: string | null) => {
      const activeToken = overrideToken !== undefined ? overrideToken : token;
      if (!activeToken) {
        setUser(null);
        setBookings([]);
        return;
      }

      setIsLoading(true);
      try {
        const [profile, remoteBookings] = await Promise.all([
          fetchCurrentProfile(activeToken),
          fetchMyBookings(activeToken),
        ]);
        if (profile) {
          setUser(profile);
        }
        setBookings(remoteBookings);
      } finally {
        setIsLoading(false);
      }
    },
    [token]
  );

  const setAuthenticatedSession = useCallback(
    async (nextUser: UserProfile, nextToken: string) => {
      setUser(nextUser);
      setToken(nextToken);

      try {
        await Promise.allSettled([
          syncGuestWishlistToServer(nextToken),
          syncGuestCartToServer(nextToken),
        ]);
      } catch {
        void 0;
      }

      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
        queryClient.invalidateQueries({ queryKey: ['cart'] }),
        queryClient.invalidateQueries({ queryKey: ['faqs'] }),
      ]);

      try {
        const remoteBookings = await fetchMyBookings(nextToken);
        setBookings(remoteBookings);
      } catch {
        setBookings([]);
      }
    },
    [queryClient]
  );

  const login = useCallback(
    async (payload: LoginPayload): Promise<UserProfile> => {
      setIsLoading(true);
      try {
        const session = await loginCustomer(payload);
        await setAuthenticatedSession(session.user, session.accessToken);
        showToast({
          title: 'Signed In',
          message: `Welcome back, ${session.user.fullName.split(' ')[0] || 'Trekker'}!`,
          variant: 'success',
        });
        return session.user;
      } finally {
        setIsLoading(false);
      }
    },
    [setAuthenticatedSession, showToast]
  );

  const signup = useCallback(
    async (payload: SignupPayload): Promise<{ message: string; signedIn: boolean }> => {
      setIsLoading(true);
      try {
        const result = await signupCustomer(payload);
        if (result.accessToken) {
          await setAuthenticatedSession(result.user, result.accessToken);
          showToast({
            title: 'Account Created',
            message: 'Welcome to Universal Camper! Your account is ready.',
            variant: 'success',
          });
          return { message: result.message, signedIn: true };
        }
        showToast({
          title: 'Account Created',
          message: result.message || 'Account created! Please sign in.',
          variant: 'success',
        });
        return { message: result.message, signedIn: false };
      } finally {
        setIsLoading(false);
      }
    },
    [setAuthenticatedSession, showToast]
  );

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload): Promise<UserProfile> => {
      if (!token) {
        throw new Error('Please sign in to update your profile.');
      }
      const updated = await updateCustomerProfile(payload, token);
      setUser((prev) => ({ ...(prev ?? updated), ...updated }));
      showToast({
        title: 'Profile Updated',
        message: 'Your profile changes have been saved.',
        variant: 'success',
      });
      return updated;
    },
    [token, showToast]
  );

  const logout = useCallback(async () => {
    const activeToken = token;
    setUser(null);
    setToken(null);
    setBookings([]);
    await logoutAccount(activeToken);
    await Promise.allSettled([
      queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
      queryClient.invalidateQueries({ queryKey: ['cart'] }),
    ]);
    showToast({
      title: 'Signed Out',
      message: 'You have been signed out safely.',
      variant: 'info',
    });
  }, [token, queryClient, showToast]);

  return (
    <AuthContext.Provider
      value={{
        user,
        bookings,
        token,
        isLoading,
        login,
        signup,
        updateProfile,
        refreshSession,
        setAuthenticatedSession,
        logout,
        getAuthHeaders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
