import { ShieldCheck } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { getCompanyInfo } from '@/lib/repositories/company.repository';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Safety, Rescue Training & Official Certifications',
  description:
    'Inspect Universal Camper UTDB Registration (UTTR/UTTARKASHI/13-2022/005582), NIM Advance Course Grade A, NATHM Nepal Trekking Guide certificate, and Wilderness First Aid standards.',
  path: '/about/safety-certifications',
});

export default function SafetyCertificationsPage() {
  const company = getCompanyInfo();

  return (
    <>
      <PageBanner
        eyebrow="Verified Accreditations"
        title="Safety Protocols & Official Certifications"
        subtitle="Every expedition operates under government tourism registration, qualified mountaineering instruction, and wilderness rescue training."
        image="/images/official/expedition-bali-pass.jpg"
        imageAlt="Alpine rescue and high pass team traverse"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'About', href: '/about' },
          { name: 'Safety & Certifications', href: '/about/safety-certifications' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {company.certifications.map((cert) => (
            <div
              key={cert.title}
              className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
            >
              <div className="flex items-center gap-2 text-primary">
                <ShieldCheck className="h-5 w-5" />
                <h2 className="text-lg font-bold text-ink">{cert.title}</h2>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{cert.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-14">
          <h2 className="text-2xl font-bold text-ink">
            Official Registration &amp; Training Records
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Original accreditation certificates held by Universal Camper leadership and operations.
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {company.registrationProofs.map((proof) => (
              <figure
                key={proof.title}
                className="overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-xs"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-lg bg-canvas">
                  <img
                    src={proof.image}
                    alt={`${proof.title} — ${proof.subtitle}`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <figcaption className="mt-3">
                  <p className="text-sm font-bold text-ink">{proof.title}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{proof.subtitle}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
