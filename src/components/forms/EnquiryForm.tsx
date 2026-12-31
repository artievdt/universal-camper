'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/ToastProvider';
import { trackEnquirySubmit } from '@/lib/analytics';
import { submitEnquiry } from '@/lib/services/enquiry.service';
import { enquirySchema, type EnquiryInput } from '@/lib/validation';

interface EnquiryFormProps {
  enquiryType: EnquiryInput['enquiryType'];
  defaultDestination?: string;
  heading?: string;
  showOrganizationField?: boolean;
}

export function EnquiryForm({
  enquiryType,
  defaultDestination = '',
  heading = 'Send an Enquiry to Our Operations Desk',
  showOrganizationField = false,
}: EnquiryFormProps) {
  const { showToast } = useToast();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      enquiryType,
      name: '',
      email: '',
      phone: '',
      destinationOrTrek: defaultDestination,
      preferredMonth: '',
      organization: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (values: EnquiryInput) => {
    setServerError(null);
    try {
      const data = await submitEnquiry(values);
      trackEnquirySubmit(values.enquiryType, values.destinationOrTrek);
      setSubmittedRef(data.referenceId || 'LOGGED');
      showToast({
        title: 'Enquiry Sent',
        message: 'Our operations team will get back to you within one business day.',
        variant: 'success',
      });
      reset();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to submit enquiry right now. Please call +91 8777208318.';
      setServerError(msg);
      showToast({ title: 'Enquiry Failed', message: msg, variant: 'error' });
    }
  };

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-primary/40 bg-surface p-6 text-center shadow-xs">
        <CheckCircle2 className="mx-auto h-8 w-8 text-primary" />
        <h3 className="mt-3 text-lg font-bold text-ink">Enquiry Received</h3>
        <p className="mt-1.5 text-sm text-ink-muted">
          Reference <span className="font-mono font-semibold text-ink">{submittedRef}</span>. Our
          team will reply within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedRef(null)}
          className="mt-4 rounded-lg border border-border px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <h3 className="text-lg font-bold text-ink">{heading}</h3>
      <p className="mt-1 text-xs text-ink-muted">
        Direct support via Mon–Sat operations desk · info@universalcamper.org
      </p>

      {serverError && (
        <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          {serverError}
        </div>
      )}

      {/* Spam honeypot */}
      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-ink-muted">Your Name</label>
          <input
            type="text"
            {...register('name')}
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
          {errors.name && <p className="mt-1 text-[11px] text-red-700">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Email Address</label>
          <input
            type="email"
            {...register('email')}
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
          {errors.email && <p className="mt-1 text-[11px] text-red-700">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Phone / WhatsApp</label>
          <input
            type="tel"
            {...register('phone')}
            placeholder="+91 98XXXXXXXX"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
          {errors.phone && <p className="mt-1 text-[11px] text-red-700">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">
            Preferred Trek / Region
          </label>
          <input
            type="text"
            {...register('destinationOrTrek')}
            placeholder="Kedarkantha / Kashmir Great Lakes / EBC"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        {showOrganizationField && (
          <div>
            <label className="block text-xs font-semibold text-ink-muted">
              Company / School / Group Name
            </label>
            <input
              type="text"
              {...register('organization')}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Preferred Month</label>
          <input
            type="text"
            {...register('preferredMonth')}
            placeholder="e.g. January or June 2027"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Estimated Group Size</label>
          <input
            type="number"
            min={1}
            max={500}
            {...register('groupSize')}
            placeholder="8"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-ink-muted">
            Requirements / Pickup City / Questions
          </label>
          <textarea
            rows={4}
            {...register('message')}
            placeholder="Share travel dates, experience level, or transport requirements..."
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
          {errors.message && (
            <p className="mt-1 text-[11px] text-red-700">{errors.message.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
      </button>
    </form>
  );
}
