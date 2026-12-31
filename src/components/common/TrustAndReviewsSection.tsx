import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { getCompanyInfo } from '@/lib/repositories/company.repository';

export function TrustedPartnersSection() {
  const company = getCompanyInfo();

  return (
    <section
      aria-labelledby="trusted-partners-heading"
      className="border-t border-border/80 bg-surface py-12 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 border-b border-border/60 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Official Affiliations &amp; Partners
            </p>
            <h2
              id="trusted-partners-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              Meet Our Trusted Partners
            </h2>
          </div>

          <Link
            href="/about/safety-certifications"
            className="group inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-surface-muted/60 px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:scale-105" />
            <span>View UTDB, NIM &amp; NATHM Certifications</span>
          </Link>
        </div>

        {/* Partner Logos Grid */}
        <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {company.trustedPartners.map((partner) => (
            <div
              key={partner.name}
              title={partner.name}
              className="group flex h-24 items-center justify-center rounded-lg border border-border/80 bg-surface p-4 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                className="max-h-12 w-auto max-w-full object-cover opacity-90 transition duration-200 group-hover:scale-105 group-hover:opacity-100"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
