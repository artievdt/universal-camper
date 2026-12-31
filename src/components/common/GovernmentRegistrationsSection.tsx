import Link from 'next/link';
import { Award } from 'lucide-react';
import { getCompanyInfo } from '@/lib/repositories/company.repository';

export function GovernmentRegistrationsSection() {
  const company = getCompanyInfo();

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <Award className="h-4 w-4" />
            Awards, Safety & Registrations
          </div>

          <h3 className="mt-2 text-2xl font-bold text-ink">
            Government-Registered & Rescue-Trained Expeditions
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Operating under Uttarakhand Tourism Development Board registration{' '}
            <span className="font-mono font-medium text-ink">UTTR/UTTARKASHI/13-2022/005582</span>,
            backed by TripAdvisor Certificate of Excellence recognition and mountaineering
            accreditations from NIM Uttarkashi & NATHM Nepal.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/about/awards-reviews"
              className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
            >
              Awards & Reviews
            </Link>

            <Link
              href="/about"
              className="rounded-lg border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition hover:bg-surface-muted"
            >
              Meet Director & Team
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
          {company.expeditionHighlightsGallery.map((item) => (
            <div
              key={item.title}
              className="group overflow-hidden rounded-lg border border-border bg-surface shadow-xs"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <p className="px-2.5 py-2 text-[11px] font-medium text-ink">{item.title}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
