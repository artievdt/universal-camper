'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, KeyRound, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { resetPassword } from '@/lib/services/auth.service';

type AuthMode = 'login' | 'register' | 'forgot';

interface LoginClientProps {
  initialMode?: AuthMode;
}

export function LoginClient({ initialMode = 'login' }: LoginClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const nextPath = searchParams.get('next');
  const safeNext = nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/account';

  const { login, signup, isLoading } = useAuth();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nationality, setNationality] = useState<'INDIAN' | 'FOREIGNER'>('INDIAN');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email or phone number and password.');
      return;
    }
    setBusy(true);
    try {
      await login({ identifier: identifier.trim(), password, accountType: 'Customer' });
      router.push(safeNext);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.';
      setError(msg);
      showToast({ title: 'Sign In Failed', message: msg, variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setError('Please fill in all fields (password must be at least 6 characters).');
      return;
    }
    setBusy(true);
    try {
      const result = await signup({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        nationality,
      });
      if (result.signedIn) {
        router.push(safeNext);
      } else {
        setNotice(result.message || 'Account created! Please sign in with your new credentials.');
        setIdentifier(email.trim());
        setMode('login');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not create your account. Please try again.';
      setError(msg);
      showToast({ title: 'Registration Failed', message: msg, variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!identifier.trim() || newPassword.length < 6) {
      setError('Enter your registered email/phone and a new password (at least 6 characters).');
      return;
    }
    setBusy(true);
    try {
      const msg = await resetPassword(identifier.trim(), newPassword);
      const text = msg || 'Password updated. You can now sign in.';
      setNotice(text);
      showToast({ title: 'Password Updated', message: text, variant: 'success' });
      setMode('login');
      setPassword('');
      setNewPassword('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reset password right now.';
      setError(msg);
      showToast({ title: 'Reset Failed', message: msg, variant: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const submitting = busy || isLoading;

  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
      {/* Left Intro */}
      <div className="flex flex-col justify-center lg:col-span-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Trekker Account
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {mode === 'login'
            ? 'Welcome Back to the Trail'
            : mode === 'register'
              ? 'Create Your Trekker Profile'
              : 'Reset Your Password'}
        </h1>
        <p className="mt-3 text-sm leading-7 text-ink-muted">
          Sync your wishlist and Trek Bag across devices, manage bookings, and speed through
          Himalayan trek checkouts.
        </p>

        <ul className="mt-6 space-y-3 text-sm text-ink-muted">
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            <span>Guest wishlist &amp; Trek Bag auto-sync when you sign in</span>
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            <span>Access saved traveller details and booking history</span>
          </li>
        </ul>
      </div>

      {/* Right Form Card */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8 lg:col-span-7">
        {/* Mode Tabs */}
        <div className="mb-6 flex gap-6 border-b border-border">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setNotice('');
            }}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              mode === 'login'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setNotice('');
            }}
            className={`border-b-2 pb-3 text-sm font-semibold transition ${
              mode === 'register'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Create Account
          </button>
          {mode === 'forgot' && (
            <span className="border-b-2 border-primary pb-3 text-sm font-semibold text-primary">
              Reset Password
            </span>
          )}
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-4 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-primary">
            {notice}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Email or Phone Number
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
                <input
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or 9876543210"
                  required
                  className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-ink">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setNotice('');
                  }}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={(e) => void handleRegister(e)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-ink">Full Name</label>
                <div className="relative flex items-center">
                  <User className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    required
                    className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Phone Number</label>
                <div className="relative flex items-center">
                  <Phone className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    required
                    className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Password</label>
                <div className="relative flex items-center">
                  <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    required
                    className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Nationality</label>
                <select
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value as 'INDIAN' | 'FOREIGNER')}
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                >
                  <option value="INDIAN">Indian</option>
                  <option value="FOREIGNER">International</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
            >
              <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={(e) => void handleForgot(e)} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Registered Email or Phone
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">New Password</label>
              <div className="relative flex items-center">
                <KeyRound className="pointer-events-none absolute left-3 h-4 w-4 text-ink-muted" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  className="w-full rounded-lg border border-border bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
            >
              <span>{submitting ? 'Updating...' : 'Update Password'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className="block w-full text-center text-xs font-semibold text-ink-muted hover:text-primary"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-ink-muted">
          By continuing, you agree to our{' '}
          <Link href="/terms-conditions" className="font-semibold text-primary hover:underline">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy-policy" className="font-semibold text-primary hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
