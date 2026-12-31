import Link from 'next/link';
import { Award, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { getCompanyInfo } from '@/lib/repositories/company.repository';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'About Universal Camper | Director, Team & Story Since 2018',
  description:
    'Meet Universal Camper founder Pratham Chatterjee, Head of Guide Deepak Chhetri, Nepal Head of Operations Dipak Kulung Rai, and Trek Leader Survi Chauhan.',
  path: '/about',
});

export default function AboutPage() {
  const company = getCompanyInfo();

  return (
    <>
      <PageBanner
        eyebrow={`Founded ${company.foundedYear} · "${company.motto}"`}
        title="About Universal Camper"
        subtitle="Born out of real Himalayan mountaineering expeditions—combining safety rigor, Leave-No-Trace discipline, and authentic trail hospitality."
        image="/images/official/expedition-bali-pass.jpg"
        imageAlt="Universal Camper expedition climbers crossing high alpine snow pass"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'About Us', href: '/about' },
        ]}
      />

      {/* Director Story */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Founder &amp; Director
            </p>
            <h2 className="mt-2 text-3xl font-bold text-ink">{company.director.name}</h2>
            <p className="mt-1 text-sm font-semibold text-primary">
              Climbing Since {company.director.climbingSince} · Founded Universal Camper in{' '}
              {company.foundedYear}
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">{company.director.bio}</p>

            <div className="mt-6 rounded-lg border border-border bg-surface p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-ink">
                Notable Expeditions &amp; 6,000m Summits
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                {company.director.notableExpeditions.join(' · ')}
              </p>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
                <Mail className="h-3.5 w-3.5 text-primary" />
                <span>{company.director.email}</span>
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-sm">
              <div className="aspect-[4/5] overflow-hidden rounded-lg bg-surface-muted">
                <img
                  src={company.director.photo}
                  alt={`${company.director.name} — ${company.director.role}`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <p className="mt-2.5 text-center text-xs font-bold text-ink">
                {company.director.name}
              </p>
              <p className="text-center text-[11px] text-ink-muted">{company.director.role}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-sm">
              <div className="aspect-[4/5] overflow-hidden rounded-lg bg-canvas">
                <img
                  src={company.director.certificateImage}
                  alt={company.director.certificateLabel}
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="mt-2.5 text-center text-[11px] font-semibold text-ink">
                {company.director.certificateLabel}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Operations & Mountain Leadership Team */}
      <section className="border-y border-border bg-surface-muted/50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Mountain Leadership
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-ink sm:text-3xl">
                Our Operations &amp; Expedition Team
              </h2>
            </div>
            <Link
              href="/about/safety-certifications"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <ShieldCheck className="h-4 w-4" />
              View All Safety Credentials
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {company.teamMembers.map((member) => (
              <article
                key={member.name}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs"
              >
                <div className="aspect-[4/4] overflow-hidden bg-surface-muted">
                  <img
                    src={member.photo}
                    alt={`${member.name} — ${member.role}`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-ink">{member.name}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-primary">{member.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Rescue, Conservation & Offices */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {company.certifications.map((cert) => (
            <div key={cert.title} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center gap-2 text-primary">
                <Award className="h-5 w-5" />
                <h3 className="text-lg font-bold text-ink">{cert.title}</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{cert.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {company.offices.map((office) => (
            <div
              key={office.label}
              className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-6"
            >
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h3 className="text-base font-bold text-ink">{office.label}</h3>
                <p className="mt-1 text-sm text-ink-muted">{office.address}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
