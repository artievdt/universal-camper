'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, CheckCircle2, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/ToastProvider';
import { submitCareerApplication } from '@/lib/services/career.service';
import { careerApplicationSchema, type CareerApplicationInput } from '@/lib/validation';

interface CareerApplicationFormProps {
  selectedRoleTitle?: string;
  roleOptions?: string[];
}

const DEFAULT_OPEN_ROLES = [
  'Certified Trek Leader (BMC / AMC)',
  'Local Mountain Guide (Uttarakhand / Himachal / Nepal)',
  'Wilderness First-Aid / High-Altitude Medic',
  'Operations & Logistics Coordinator (Dehradun / Noida / Kolkata)',
  'Outdoor Visual Storyteller / Expedition Photographer',
];

export function CareerApplicationForm({
  selectedRoleTitle,
  roleOptions,
}: CareerApplicationFormProps) {
  const { showToast } = useToast();
  const [appId, setAppId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const availableRoles = roleOptions && roleOptions.length > 0 ? roleOptions : DEFAULT_OPEN_ROLES;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(careerApplicationSchema),
    defaultValues: {
      roleTitle: selectedRoleTitle || availableRoles[0] || '',
      fullName: '',
      email: '',
      phone: '',
      city: '',
      certifications: '',
      experienceSummary: '',
      website: '',
    },
  });

  useEffect(() => {
    if (selectedRoleTitle) {
      setValue('roleTitle', selectedRoleTitle, { shouldValidate: true });
    }
  }, [selectedRoleTitle, setValue]);

  const onSubmit = async (values: CareerApplicationInput) => {
    setError(null);
    try {
      const data = await submitCareerApplication(values);
      setAppId(data.applicationId || 'RECEIVED');
      showToast({
        title: 'Application Submitted',
        message: 'Our field leadership team will review your application.',
        variant: 'success',
      });
      reset({
        roleTitle: selectedRoleTitle || availableRoles[0] || '',
        fullName: '',
        email: '',
        phone: '',
        city: '',
        certifications: '',
        experienceSummary: '',
        website: '',
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to submit application right now. Please email your CV to info@universalcamper.org.';
      setError(msg);
      showToast({ title: 'Submission Failed', message: msg, variant: 'error' });
    }
  };

  if (appId) {
    return (
      <div className="rounded-2xl border border-primary/40 bg-surface p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-primary" />
        <h3 className="mt-3 text-lg font-bold text-ink">Application Logged</h3>
        <p className="mt-1.5 text-sm text-ink-muted">
          Application Reference <span className="font-mono font-semibold text-ink">{appId}</span>.
          Our field leadership reviews applications weekly.
        </p>
        <button
          type="button"
          onClick={() => setAppId(null)}
          className="mt-4 rounded-lg border border-border px-4 py-2 text-xs font-semibold text-ink"
        >
          Submit Another Role
        </button>
      </div>
    );
  }

  const options =
    selectedRoleTitle && !availableRoles.includes(selectedRoleTitle)
      ? [selectedRoleTitle, ...availableRoles]
      : availableRoles;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
        <Briefcase className="h-4 w-4" />
        <span>Apply to Join Our Field Team</span>
      </div>
      <h3 className="mt-1.5 text-xl font-bold text-ink">Expedition &amp; Operations Application</h3>

      {error && (
        <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-ink-muted">Role Applied For</label>
          <select
            {...register('roleTitle')}
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
          >
            {options.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Full Name</label>
          <input
            type="text"
            {...register('fullName')}
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
          />
          {errors.fullName && (
            <p className="mt-1 text-[11px] text-red-700">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Email</label>
          <input
            type="email"
            {...register('email')}
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
          />
          {errors.email && <p className="mt-1 text-[11px] text-red-700">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">Phone Number</label>
          <input
            type="tel"
            {...register('phone')}
            placeholder="+91 98XXXXXXXX"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
          />
          {errors.phone && <p className="mt-1 text-[11px] text-red-700">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted">
            Current City / Base Location
          </label>
          <input
            type="text"
            {...register('city')}
            placeholder="Uttarkashi / Manali / Dehradun / Noida"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
          />
          {errors.city && <p className="mt-1 text-[11px] text-red-700">{errors.city.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-ink-muted">
            Certifications (NIM / HMI / NATHM / Wilderness First Aid)
          </label>
          <input
            type="text"
            {...register('certifications')}
            placeholder="e.g. NIM Advance Mountaineering Grade A, WFA Certified"
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
          />
          {errors.certifications && (
            <p className="mt-1 text-[11px] text-red-700">{errors.certifications.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-ink-muted">
            Trekking &amp; Field Leadership Experience Summary
          </label>
          <textarea
            rows={4}
            {...register('experienceSummary')}
            placeholder="List key passes led, rescue operations, or hospitality experience..."
            className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink"
          />
          {errors.experienceSummary && (
            <p className="mt-1 text-[11px] text-red-700">{errors.experienceSummary.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>{isSubmitting ? 'Submitting...' : 'Submit Application'}</span>
      </button>
    </form>
  );
}
