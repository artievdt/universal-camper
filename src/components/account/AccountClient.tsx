'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, CheckCircle2, LogOut, RotateCcw, Save, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatInr } from '@/lib/pricing';
import type { UserProfile } from '@/types/domain';

function ProfileEditorForm({
  user,
  onSaved,
  getAuthHeaders,
}: {
  user: UserProfile;
  onSaved: () => Promise<void>;
  getAuthHeaders: () => HeadersInit;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [emergencyContactName, setEmergencyContactName] = useState(user.emergencyContactName);
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(user.emergencyContactPhone);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || '');
  const [city, setCity] = useState(user.city || '');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMessage(null);
    setError(null);
    try {
      const res = await fetch('/api/account', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        credentials: 'include',
        body: JSON.stringify({
          fullName,
          phone,
          emergencyContactName,
          emergencyContactPhone,
          bloodGroup,
          city,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not save profile changes');
        return;
      }
      await onSaved();
      setSavedMessage('Profile and emergency details updated.');
    } catch {
      setError('Network error updating profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSaveProfile}
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-ink">
        <UserCheck className="h-4 w-4 text-primary" />
        <span>Trekker Profile &amp; Emergency Contact</span>
      </div>

      {savedMessage && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
          <CheckCircle2 className="h-4 w-4" />
          {savedMessage}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      <div className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink-muted">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Email</label>
          <input
            type="email"
            disabled
            value={user.email}
            className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-ink-muted"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-muted">Phone</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted">Blood Group</label>
            <input
              type="text"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              placeholder="O+"
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Home City</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Delhi / Kolkata / Bengaluru"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Emergency Contact Name
            </label>
            <input
              type="text"
              required
              value={emergencyContactName}
              onChange={(e) => setEmergencyContactName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted">Emergency Phone</label>
            <input
              type="tel"
              required
              value={emergencyContactPhone}
              onChange={(e) => setEmergencyContactPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}

export function AccountClient() {
  const router = useRouter();
  const { user, bookings, isLoading, refreshSession, logout, getAuthHeaders } = useAuth();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-ink-muted">
        Loading your trekker account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
          <h2 className="text-xl font-bold text-ink">Sign in to view your account</h2>
          <p className="mt-2 text-sm text-ink-muted">
            Log in with Email OTP, Mobile OTP, or the demo trekker account to inspect bookings and
            update emergency contacts.
          </p>
          <Link
            href="/login?next=/account"
            className="mt-6 inline-flex items-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Go to Customer Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
            Signed in via {user.authProvider}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-ink">Welcome back, {user.fullName}</h2>
        </div>

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push('/');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink transition hover:bg-surface-muted"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ProfileEditorForm
            key={`${user.id}-${user.fullName}-${user.phone}`}
            user={user}
            onSaved={() => refreshSession()}
            getAuthHeaders={getAuthHeaders}
          />
        </div>

        <div className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-ink">
              Your Trek Reservations ({bookings.length})
            </h3>
            <Link
              href="/booking"
              className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              Book Another Trek
            </Link>
          </div>

          {bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking.bookingReference}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      {booking.bookingReference}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        booking.paymentStatus === 'paid'
                          ? 'bg-primary/10 text-primary'
                          : 'bg-accent/15 text-accent'
                      }`}
                    >
                      {booking.paymentStatus}
                    </span>
                  </div>

                  <h4 className="mt-2 text-lg font-bold text-ink">
                    <Link href={`/treks/${booking.trekSlug}`} className="hover:text-primary">
                      {booking.trekName}
                    </Link>
                  </h4>

                  <p className="mt-1 text-xs text-ink-muted">
                    <Calendar className="mr-1 inline h-3.5 w-3.5 text-primary" />
                    Departure: {booking.departureDateIso} · Batch {booking.batchId} ·{' '}
                    {booking.travellerCount} participant
                    {booking.travellerCount === 1 ? '' : 's'}
                  </p>

                  {booking.razorpayPaymentId && (
                    <p className="mt-1 font-mono text-[11px] text-ink-muted">
                      Payment ID: {booking.razorpayPaymentId}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                    <div>
                      <span className="text-[11px] text-ink-muted">
                        Total Paid (incl. 5% GST):{' '}
                      </span>
                      <span className="font-display text-base font-bold tabular-nums text-primary">
                        {formatInr(booking.totalAmountInr)}
                      </span>
                    </div>

                    <Link
                      href={`/booking?trek=${booking.trekSlug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-muted"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Re-book Similar Trek
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface p-10 text-center">
              <p className="text-sm text-ink-muted">You don&apos;t have any active bookings yet.</p>
              <Link
                href="/upcoming-treks"
                className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white"
              >
                Explore Upcoming Departures
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
