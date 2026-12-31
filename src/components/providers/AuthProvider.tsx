'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { syncGuestWishlistToServer } from '@/lib/services/wishlist.service';
import type { BookingRecord, UserProfile } from '@/types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  bookings: BookingRecord[];
  token: string | null;
  isLoading: boolean;
  refreshSession: (overrideToken?: string | null) => Promise<void>;
  setAuthenticatedSession: (user: UserProfile, token: string) => Promise<void>;
  logout: () => Promise<void>;
  getAuthHeaders: () => HeadersInit;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const getAuthHeaders = useCallback((): HeadersInit => {
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, [token]);

  const refreshSession = useCallback(
    async (overrideToken?: string | null) => {
      try {
        const activeToken = overrideToken !== undefined ? overrideToken : token;
        const res = await fetch('/api/account', {
          credentials: 'include',
          headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : undefined,
        });
        if (!res.ok) {
          setUser(null);
          setBookings([]);
          return;
        }
        const data = (await res.json()) as {
          user: UserProfile;
          bookings: BookingRecord[];
        };
        setUser(data.user);
        setBookings(data.bookings || []);
      } catch {
        setUser(null);
        setBookings([]);
      } finally {
        setIsLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    let active = true;
    fetch('/api/account', { credentials: 'include' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setUser(null);
          setBookings([]);
          return;
        }
        const data = (await res.json()) as {
          user: UserProfile;
          bookings: BookingRecord[];
        };
        if (active) {
          setUser(data.user);
          setBookings(data.bookings || []);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setBookings([]);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const setAuthenticatedSession = useCallback(
    async (nextUser: UserProfile, nextToken: string) => {
      setUser(nextUser);
      setToken(nextToken);
      try {
        await syncGuestWishlistToServer(nextToken);
      } catch {
        // Keep login flow resilient if wishlist sync fails.
      }
      await refreshSession(nextToken);
    },
    [refreshSession]
  );

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    setUser(null);
    setToken(null);
    setBookings([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        bookings,
        token,
        isLoading,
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
