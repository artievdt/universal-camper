'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'info' | 'error';

export interface ToastInput {
  message: string;
  title?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastItem {
  id: string;
  message: string;
  title?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (input: ToastInput | string) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_TOASTS = 4;
const DEFAULT_DURATION_MS = 3200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (input: ToastInput | string) => {
      const config: ToastInput = typeof input === 'string' ? { message: input } : input;
      const message = config.message.trim();
      if (!message) return;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const next: ToastItem = {
        id,
        title: config.title,
        message,
        variant: config.variant ?? 'success',
      };

      setToasts((prev) => [next, ...prev].slice(0, MAX_TOASTS));

      const timer = setTimeout(() => {
        dismissToast(id);
      }, config.durationMs ?? DEFAULT_DURATION_MS);

      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2.5 sm:bottom-6 sm:right-6"
      >
        {toasts.map((toast) => {
          const isError = toast.variant === 'error';
          const isInfo = toast.variant === 'info';

          return (
            <div
              key={toast.id}
              role={isError ? 'alert' : 'status'}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur-sm transition ${
                isError
                  ? 'border-red-300 bg-red-50 text-red-900'
                  : isInfo
                    ? 'border-primary/25 bg-surface text-ink'
                    : 'border-primary/30 bg-primary-dark text-white'
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isError ? (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                ) : isInfo ? (
                  <Info className="h-4 w-4 text-primary" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-secondary-light" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                {toast.title && (
                  <p className="font-display text-xs font-bold tracking-wide uppercase">
                    {toast.title}
                  </p>
                )}
                <p
                  className={`leading-snug ${
                    toast.title ? 'mt-0.5 text-xs' : 'text-[13px] font-medium'
                  } ${isError ? 'text-red-800' : isInfo ? 'text-ink' : 'text-white/95'}`}
                >
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className={`shrink-0 rounded-md p-0.5 transition ${
                  isError
                    ? 'text-red-600 hover:bg-red-100'
                    : isInfo
                      ? 'text-ink-muted hover:bg-canvas hover:text-ink'
                      : 'text-white/70 hover:bg-white/15 hover:text-white'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}
