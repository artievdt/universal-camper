import Link from 'next/link';
import { Award } from 'lucide-react';
import { getCompanyInfo } from '@/lib/config/site';

export function GovernmentRegistrationsSection() {
  const company = getCompanyInfo();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
            <Award className="h-4 w-4" />
            <span>Safety &amp; Registrations</span>
          </p>

          <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
            Government-Registered &amp; Rescue-Trained Leaders
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Operating under Uttarakhand Tourism Development Board registration{' '}
            <span className="font-mono font-medium text-ink tabular-nums">
              UTTR/UTTARKASHI/13-2022/005582
            </span>
            , led by mountaineering graduates from NIM Uttarkashi and NATHM Nepal.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/about/safety-certifications"
              className="rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover"
            >
              Inspect Certifications
            </Link>
            <Link
              href="/about"
              className="rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-ink transition hover:border-primary hover:text-primary"
            >
              Meet Our Team
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:col-span-7">
          {company.expeditionHighlightsGallery.map((item) => (
            <figure
              key={item.title}
              className="overflow-hidden rounded-xl border border-border bg-surface"
            >
              <div className="aspect-[4/3] overflow-hidden bg-surface-muted">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  loading="lazy"
                />
              </div>
              <figcaption className="px-3 py-2 text-[11px] font-semibold text-ink">
                {item.title}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
