'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, KeyRound, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import type { UserProfile } from '@/types/domain';

interface LoginClientProps {
  defaultMode?: 'login' | 'register';
}

export function LoginClient({ defaultMode = 'login' }: LoginClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuthenticatedSession } = useAuth();
  const nextUrl = searchParams.get('next') || '/account';
  const urlMode = searchParams.get('mode') === 'register' ? 'register' : defaultMode;

  const [mode, setMode] = useState<'login' | 'register'>(urlMode);

  const [channel, setChannel] = useState<'email' | 'phone'>('email');
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [sandboxHint, setSandboxHint] = useState<string | null>(null);
  const [googleOpen, setGoogleOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ channel, identifier }),
      });
      const data = (await res.json()) as {
        error?: string;
        sandboxOtpHint?: string;
      };
      if (!res.ok) {
        setError(data.error || 'Could not send verification code');
        return;
      }
      setOtpSent(true);
      setSandboxHint(data.sandboxOtpHint ?? null);
    } catch {
      setError('Network error while requesting verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          channel,
          identifier,
          otp,
          fullName: fullName.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: UserProfile;
        token?: string;
      };
      if (!res.ok || !data.user || !data.token) {
        setError(data.error || 'Verification failed');
        return;
      }
      await setAuthenticatedSession(data.user, data.token);
      router.push(nextUrl);
    } catch {
      setError('Network error during verification.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: googleEmail, fullName: googleName }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: UserProfile;
        token?: string;
      };
      if (!res.ok || !data.user || !data.token) {
        setError(data.error || 'Google sign-in failed');
        return;
      }
      await setAuthenticatedSession(data.user, data.token);
      router.push(nextUrl);
    } catch {
      setError('Unable to reach authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoUser = async () => {
    setError(null);
    setLoading(true);
    try {
      await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ channel: 'email', identifier: 'trekker@universalcamper.org' }),
      });
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          channel: 'email',
          identifier: 'trekker@universalcamper.org',
          otp: '485230',
        }),
      });
      const data = (await res.json()) as { user?: UserProfile; token?: string };
      if (res.ok && data.user && data.token) {
        await setAuthenticatedSession(data.user, data.token);
        router.push(nextUrl);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-md sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <ShieldCheck className="h-4 w-4" />
          <span>Customer Portal</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-border bg-canvas p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setOtpSent(false);
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'login' ? 'bg-primary text-white shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setOtpSent(false);
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'register'
                ? 'bg-primary text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Register
          </button>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-ink">
          {mode === 'register' ? 'Create Trekker Account' : 'Sign in to Universal Camper'}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          {mode === 'register'
            ? 'Register to save your emergency contact details and complete trek bookings.'
            : 'Manage your trek reservations, emergency contacts, and payment receipts.'}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        {/* Channel Switcher */}
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-lg bg-canvas p-1">
          <button
            type="button"
            onClick={() => {
              setChannel('email');
              setOtpSent(false);
              setIdentifier('');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              channel === 'email' ? 'bg-primary text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            Email OTP
          </button>
          <button
            type="button"
            onClick={() => {
              setChannel('phone');
              setOtpSent(false);
              setIdentifier('');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              channel === 'phone' ? 'bg-primary text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            Mobile OTP
          </button>
        </div>

        {!otpSent ? (
          <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-muted">
                {channel === 'email' ? 'Email Address' : 'Mobile Number (+91 / International)'}
              </label>
              <input
                type={channel === 'email' ? 'email' : 'tel'}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={channel === 'email' ? 'you@example.com' : '+91 98XXXXXXXX'}
                className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted">
                Full Name {mode === 'register' ? '*' : '(for first-time trekkers)'}
              </label>
              <input
                type="text"
                required={mode === 'register'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name as on Government ID"
                className="mt-1.5 w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
            >
              <span>{loading ? 'Sending Code...' : 'Send 6-Digit Verification Code'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            {sandboxHint && (
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-ink">
                <p className="font-semibold text-primary">Sandbox Verification Mode</p>
                <p className="mt-0.5 text-ink-muted">
                  SMTP/SMS gateway not configured in this environment. Use code:{' '}
                  <span className="font-mono font-bold text-ink">{sandboxHint}</span>
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink-muted">
                Enter 6-Digit OTP sent to {identifier}
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="485230"
                  className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-9 pr-3 font-mono text-sm tracking-widest text-ink focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="rounded-lg border border-border px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted"
              >
                Change
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
              >
                {loading ? 'Verifying...' : 'Verify & Sign In'}
              </button>
            </div>
          </form>
        )}

        <div className="my-5 flex items-center gap-3 text-xs text-ink-muted">
          <div className="h-px flex-1 bg-border" />
          <span>or</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Google Auth Adapter */}
        {!googleOpen ? (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setGoogleOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-canvas px-4 py-2.5 text-xs font-semibold text-ink transition hover:bg-surface-muted"
            >
              Continue with Google Account
            </button>
            <button
              type="button"
              onClick={handleDemoUser}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Quick Demo Trekker Sign-In
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleGoogleSignIn}
            className="space-y-3 rounded-lg border border-border bg-canvas p-4"
          >
            <p className="text-xs font-semibold text-ink">Google Sign-In (Sandbox Profile)</p>
            <input
              type="text"
              required
              value={googleName}
              onChange={(e) => setGoogleName(e.target.value)}
              placeholder="Your Name"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
            <input
              type="email"
              required
              value={googleEmail}
              onChange={(e) => setGoogleEmail(e.target.value)}
              placeholder="name@gmail.com"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGoogleOpen(false)}
                className="rounded-lg border border-border px-3 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white"
              >
                Sign in with Google
              </button>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-[11px] text-ink-muted">
          By signing in you agree to our{' '}
          <Link href="/terms-conditions" className="text-primary underline">
            Terms &amp; Conditions
          </Link>{' '}
          and{' '}
          <Link href="/privacy-policy" className="text-primary underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
