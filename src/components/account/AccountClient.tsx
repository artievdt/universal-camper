'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Heart, LogOut, Mountain, ShoppingBag, User } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { formatInr } from '@/lib/pricing';
import { readLocalBookings } from '@/lib/services/booking.service';

export function AccountClient() {
  const router = useRouter();
  const { user, bookings, updateProfile, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { itemCount: cartCount } = useCart();

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const name = nameDraft ?? user?.fullName ?? '';
  const phone = phoneDraft ?? user?.phone ?? '';
  const email = emailDraft ?? user?.email ?? '';

  const localBookings = typeof window !== 'undefined' ? readLocalBookings() : [];
  const displayedBookings = bookings.length > 0 ? bookings : localBookings;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        mobile: phone.trim(),
        email: email.trim(),
      });
      setNameDraft(null);
      setPhoneDraft(null);
      setEmailDraft(null);
      setNotice('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <User className="mx-auto h-10 w-10 text-primary/60" />
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Sign in to Your Account</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Manage your profile, saved treks, Trek Bag, and booking history in one place.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login?next=/account"
            className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Trekker Dashboard
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">
            Hello, {user.fullName || 'Trekker'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{user.email || user.phone}</p>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-red-300 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Quick Links */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          href="/wishlist"
          className="flex items-center justify-between rounded-xl border border-border bg-surface p-5 transition hover:border-primary"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Wishlist</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">{wishlistCount}</p>
          </div>
          <Heart className="h-6 w-6 text-primary" />
        </Link>

        <Link
          href="/cart"
          className="flex items-center justify-between rounded-xl border border-border bg-surface p-5 transition hover:border-primary"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Trek Bag</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">{cartCount}</p>
          </div>
          <ShoppingBag className="h-6 w-6 text-primary" />
        </Link>

        <Link
          href="/treks"
          className="flex items-center justify-between rounded-xl border border-border bg-surface p-5 transition hover:border-primary"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Bookings</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">
              {displayedBookings.length}
            </p>
          </div>
          <Mountain className="h-6 w-6 text-primary" />
        </Link>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-ink">Profile Details</h2>

          {notice && (
            <p className="mt-3 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs text-primary">
              {notice}
            </p>
          )}
          {error && (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={(e) => void handleSave(e)} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setNameDraft(e.target.value)}
                required
                className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmailDraft(e.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhoneDraft(e.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Bookings List */}
        <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-ink">Booking History</h2>
          {displayedBookings.length === 0 ? (
            <div className="mt-6 rounded-xl bg-canvas p-8 text-center">
              <p className="text-sm text-ink-muted">You haven’t made any trek bookings yet.</p>
              <Link
                href="/treks"
                className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                Explore Treks
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {displayedBookings.map((b, idx) => (
                <div
                  key={b.bookingReference || idx}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-canvas p-4"
                >
                  <div>
                    <p className="font-display text-base font-bold text-ink">{b.trekName}</p>
                    <p className="text-xs text-ink-muted">
                      Ref: {b.bookingReference}
                      {b.departureDateIso ? ` · ${b.departureDateIso}` : ''}
                      {b.paymentStatus ? ` · ${b.paymentStatus}` : ''}
                    </p>
                  </div>
                  <p className="font-display text-base font-bold tabular-nums text-primary">
                    {b.totalAmountInr ? formatInr(b.totalAmountInr) : 'On Request'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
