'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  User,
} from 'lucide-react';
import { SafeImage } from '@/components/common/SafeImage';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDifficultyLabel, getImageUrl } from '@/lib/helper';
import { formatInr } from '@/lib/pricing';
import {
  createBooking,
  readLocalBookings,
  saveLocalBookings,
} from '@/lib/services/booking.service';
import type { BookingRecord, TravellerInput } from '@/types/domain';

type Step = 1 | 2 | 3;

const FALLBACK_IMG = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

function makeEmptyTraveller(fullName = ''): TravellerInput {
  return {
    fullName,
    age: 28,
    gender: 'Other',
    emergencyContactName: '',
    emergencyContactPhone: '',
    idType: 'Aadhaar',
  };
}

export function BookingClient() {
  const searchParams = useSearchParams();
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const { items, subtotalInr, gstAmountInr, totalInr, travellerTotal, clearAll } = useCart();

  const [step, setStep] = useState<Step>(1);
  const [contactEmailDraft, setContactEmail] = useState<string | null>(null);
  const [contactPhoneDraft, setContactPhone] = useState<string | null>(null);
  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [travellerDrafts, setTravellerDrafts] = useState<Record<number, TravellerInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    reference: string;
    total: number;
    email: string;
    apiPending: boolean;
  } | null>(null);

  const requestedTrekSlug = searchParams.get('trek') ?? '';
  const contactEmail = contactEmailDraft ?? user?.email ?? '';
  const contactPhone = contactPhoneDraft ?? user?.phone ?? '';
  const desiredCount = Math.max(1, Math.min(12, travellerTotal || 1));

  const travellers = useMemo<TravellerInput[]>(() => {
    return Array.from({ length: desiredCount }, (_, idx) => {
      if (travellerDrafts[idx]) return travellerDrafts[idx];
      return makeEmptyTraveller(idx === 0 ? user?.fullName ?? '' : '');
    });
  }, [desiredCount, travellerDrafts, user?.fullName]);

  const updateTraveller = <K extends keyof TravellerInput>(
    index: number,
    key: K,
    value: TravellerInput[K]
  ) => {
    setTravellerDrafts((prev) => {
      const current = prev[index] ?? makeEmptyTraveller(index === 0 ? user?.fullName ?? '' : '');
      return {
        ...prev,
        [index]: { ...current, [key]: value },
      };
    });
  };

  const validateStep2 = (): string | null => {
    if (!contactEmail.trim() || !contactEmail.includes('@')) {
      return 'Please enter a valid contact email address.';
    }
    if (contactPhone.replace(/\D/g, '').length < 10) {
      return 'Please enter a valid 10-digit phone number.';
    }
    for (let i = 0; i < travellers.length; i += 1) {
      const t = travellers[i];
      if (!t.fullName.trim()) return `Please enter full name for Traveller ${i + 1}.`;
      if (!t.age || t.age < 8 || t.age > 80) {
        return `Please enter a valid age (8–80) for Traveller ${i + 1}.`;
      }
      if (!t.emergencyContactName.trim() || t.emergencyContactPhone.replace(/\D/g, '').length < 10) {
        return `Please add emergency contact details for Traveller ${i + 1}.`;
      }
    }
    if (!policyAccepted) {
      return 'Please accept the booking and cancellation policies to proceed.';
    }
    return null;
  };

  const handleConfirmBooking = async () => {
    const validationError = validateStep2();
    if (validationError) {
      setError(validationError);
      showToast({ title: 'Check Details', message: validationError, variant: 'error' });
      setStep(2);
      return;
    }

    setError('');
    setSubmitting(true);

    const payload = {
      items: items.map((item) => ({
        trekId: item.trekId,
        trekSlug: item.trekSlug,
        trekName: item.trekName,
        departureDate: item.departureDate,
        departureId: item.departureId,
        durationDays: item.durationDays,
        unitPriceInr: item.unitPriceInr,
        travellers: item.travellers,
        offloadBackpack: item.offloadBackpack,
        packageOption: item.packageOption,
      })),
      travellers,
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      policyAcceptedAtIso: new Date().toISOString(),
      subtotalInr,
      gstAmountInr,
      totalAmountInr: totalInr,
    };

    try {
      const res = await createBooking(payload, token);
      const ref = res.bookingReference || `UC-${Date.now().toString().slice(-6)}`;
      const localRecord: BookingRecord = {
        bookingReference: ref,
        trekSlug: items[0]?.trekSlug ?? '',
        trekName: items.map((i) => i.trekName).join(', '),
        batchId: items[0]?.departureId ?? '',
        departureDateIso: items[0]?.departureDate ?? '',
        travellers,
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        packageOption: items[0]?.packageOption ?? 'base-to-base',
        offloadBackpack: Boolean(items[0]?.offloadBackpack),
        subtotalInr,
        gstAmountInr,
        totalAmountInr: totalInr,
        paymentStatus: 'Pending Payment',
        createdAtIso: new Date().toISOString(),
      } as unknown as BookingRecord;
      saveLocalBookings([localRecord, ...readLocalBookings()].slice(0, 20));
      await clearAll({ silent: true });
      setConfirmation({ reference: ref, total: totalInr, email: contactEmail.trim(), apiPending: false });
      showToast({
        title: 'Booking Initiated',
        message: `Reference ${ref} created successfully.`,
        variant: 'success',
      });
    } catch {
      const ref = `UC-REQ-${Date.now().toString().slice(-6)}`;
      const localRecord = {
        bookingReference: ref,
        trekSlug: items[0]?.trekSlug ?? '',
        trekName: items.map((i) => i.trekName).join(', '),
        batchId: items[0]?.departureId ?? '',
        departureDateIso: items[0]?.departureDate ?? '',
        travellers,
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        packageOption: items[0]?.packageOption ?? 'base-to-base',
        offloadBackpack: Boolean(items[0]?.offloadBackpack),
        subtotalInr,
        gstAmountInr,
        totalAmountInr: totalInr,
        paymentStatus: 'Pending Callback',
        createdAtIso: new Date().toISOString(),
      } as unknown as BookingRecord;
      saveLocalBookings([localRecord, ...readLocalBookings()].slice(0, 20));
      setConfirmation({ reference: ref, total: totalInr, email: contactEmail.trim(), apiPending: true });
      showToast({
        title: 'Request Saved',
        message: `Booking request ${ref} saved locally.`,
        variant: 'info',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-surface p-8 text-center sm:p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 font-display text-3xl font-bold text-ink">
            {confirmation.apiPending ? 'Booking Request Saved' : 'Booking Initiated'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Reference:{' '}
            <span className="font-mono font-bold text-ink">{confirmation.reference}</span>
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
            {confirmation.apiPending
              ? `Our live checkout gateway is momentarily unavailable, so we saved your booking request (${formatInr(confirmation.total)}) locally. Please reach out on WhatsApp or email with reference ${confirmation.reference} so our operations team can finalize your slot.`
              : `Thank you! We sent your booking details for ${formatInr(confirmation.total)} to ${confirmation.email}. Our team will follow up with batch orientation and payment confirmation.`}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/account"
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              View My Account
            </Link>
            <Link
              href="/treks"
              className="rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
            >
              Explore More Treks
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-10 w-10 text-primary/60" />
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">No Trek Selected Yet</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {requestedTrekSlug
            ? `Open ${requestedTrekSlug} to pick your batch and travellers before checkout.`
            : 'Add a Himalayan trek to your Trek Bag to start checkout.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {requestedTrekSlug && (
            <Link
              href={`/treks/${encodeURIComponent(requestedTrekSlug)}`}
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Return to Trek
            </Link>
          )}
          <Link
            href="/treks"
            className="rounded-lg border border-border px-6 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
          >
            Browse All Treks
          </Link>
        </div>
      </div>
    );
  }

  const steps = [
    { num: 1 as Step, label: 'Review Bag', icon: ShoppingBag },
    { num: 2 as Step, label: 'Traveller Details', icon: User },
    { num: 3 as Step, label: 'Confirm & Pay', icon: CreditCard },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Progress Steps */}
      <nav aria-label="Checkout steps" className="mb-10 flex flex-wrap items-center gap-4 border-b border-border pb-6">
        {steps.map(({ num, label, icon: Icon }) => {
          const active = step === num;
          const completed = step > num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => num < step && setStep(num)}
              className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-primary text-white'
                  : completed
                    ? 'bg-primary/10 text-primary'
                    : 'text-ink-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>
                {num}. {label}
              </span>
            </button>
          );
        })}
      </nav>

      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Step 1: Review */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-ink">Review Selected Treks</h2>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center"
                >
                  <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
                    <SafeImage
                      src={getImageUrl(item.thumbnail) || FALLBACK_IMG}
                      alt={item.trekName}
                      sizes="144px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold text-ink">{item.trekName}</h3>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {[
                        item.stateLabel,
                        `${item.durationDays} Days`,
                        formatDifficultyLabel(item.grade)
                          ? `Difficulty: ${formatDifficultyLabel(item.grade)}`
                          : '',
                        `${item.travellers} ${item.travellers === 1 ? 'traveller' : 'travellers'}`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Package:{' '}
                      {item.packageOption === 'transit-hub-pickup'
                        ? 'Transit hub pickup'
                        : 'Base-to-base'}
                      {item.offloadBackpack ? ' · Backpack offloading' : ''}
                    </p>
                  </div>
                  <p className="font-display text-lg font-bold tabular-nums text-primary">
                    {formatInr(item.unitPriceInr * item.travellers)}
                  </p>
                </div>
              ))}

              <div className="flex flex-wrap justify-between gap-3 pt-4">
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Edit Trek Bag
                </Link>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  <span>Continue to Traveller Details</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Travellers */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-surface p-6">
                <h2 className="font-display text-xl font-bold text-ink">Primary Contact</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink">Email Address</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink">Phone Number</label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      required
                      className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {travellers.map((traveller, idx) => (
                <div key={idx} className="rounded-2xl border border-border bg-surface p-6">
                  <h3 className="font-display text-lg font-bold text-ink">Traveller {idx + 1}</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-ink">Full Name (as per ID)</label>
                      <input
                        type="text"
                        value={traveller.fullName}
                        onChange={(e) => updateTraveller(idx, 'fullName', e.target.value)}
                        required
                        className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink">Age</label>
                      <input
                        type="number"
                        min={8}
                        max={80}
                        value={traveller.age}
                        onChange={(e) => updateTraveller(idx, 'age', Number(e.target.value))}
                        className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink">Gender</label>
                      <select
                        value={traveller.gender}
                        onChange={(e) =>
                          updateTraveller(idx, 'gender', e.target.value as TravellerInput['gender'])
                        }
                        className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink">Emergency Contact Name</label>
                      <input
                        type="text"
                        value={traveller.emergencyContactName}
                        onChange={(e) => updateTraveller(idx, 'emergencyContactName', e.target.value)}
                        className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink">Emergency Contact Phone</label>
                      <input
                        type="tel"
                        value={traveller.emergencyContactPhone}
                        onChange={(e) => updateTraveller(idx, 'emergencyContactPhone', e.target.value)}
                        className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-4 text-xs text-ink-muted">
                <input
                  type="checkbox"
                  checked={policyAccepted}
                  onChange={(e) => setPolicyAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span>
                  I agree to the{' '}
                  <Link href="/booking-and-refund-policies" className="font-semibold text-primary hover:underline">
                    Booking &amp; Refund Policies
                  </Link>{' '}
                  and{' '}
                  <Link href="/terms-conditions" className="font-semibold text-primary hover:underline">
                    Terms &amp; Conditions
                  </Link>
                  .
                </span>
              </label>

              <div className="flex flex-wrap justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const err = validateStep2();
                    if (err) {
                      setError(err);
                      return;
                    }
                    setError('');
                    setStep(3);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  <span>Review &amp; Confirm</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirm & Pay */}
          {step === 3 && (
            <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-ink">Confirm Reservation</h2>
              <div className="grid gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-xl bg-canvas p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Contact</p>
                  <p className="mt-1 font-medium text-ink">{contactEmail}</p>
                  <p className="text-ink-muted">{contactPhone}</p>
                </div>
                <div className="rounded-xl bg-canvas p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Travellers</p>
                  <p className="mt-1 font-medium text-ink">
                    {travellers.map((t) => t.fullName).filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmBooking()}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-7 py-3 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-60"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>{submitting ? 'Submitting...' : `Confirm Booking · ${formatInr(totalInr)}`}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-ink">Order Summary</h2>
            <ul className="mt-4 space-y-2.5 border-b border-border pb-4 text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3">
                  <span className="truncate text-ink-muted">
                    {item.trekName} × {item.travellers}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-ink">
                    {formatInr(item.unitPriceInr * item.travellers)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-ink-muted">
                <dt>Subtotal (incl. add-ons)</dt>
                <dd className="tabular-nums text-ink">{formatInr(subtotalInr)}</dd>
              </div>
              <div className="flex justify-between text-ink-muted">
                <dt>GST (5%)</dt>
                <dd className="tabular-nums text-ink">{formatInr(gstAmountInr)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 font-display text-lg font-bold text-ink">
                <dt>Total Payable</dt>
                <dd className="tabular-nums text-primary">{formatInr(totalInr)}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-2 text-xs text-ink-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
              <span>UTDB registered Himalayan operator with flexible rescheduling.</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
