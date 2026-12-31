import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { getCompanyInfo } from '@/lib/config/site';

export function TrustedPartnersSection() {
  const company = getCompanyInfo();

  return (
    <section
      aria-labelledby="trusted-partners-heading"
      className="border-t border-border bg-surface py-12 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Official Affiliations
            </p>
            <h2
              id="trusted-partners-heading"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              Trusted Partners &amp; Accreditations
            </h2>
          </div>

          <Link
            href="/about/safety-certifications"
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-canvas px-4 py-2 text-xs font-semibold text-ink transition hover:border-primary hover:text-primary"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            <span>View UTDB, NIM &amp; NATHM Certificates</span>
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {company.trustedPartners.map((partner) => (
            <div
              key={partner.name}
              title={partner.name}
              className="flex h-20 items-center justify-center rounded-xl border border-border/70 bg-canvas/50 p-4 transition hover:border-primary/40 hover:bg-surface"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                className="max-h-11 w-auto max-w-full object-contain opacity-90 transition hover:opacity-100"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
