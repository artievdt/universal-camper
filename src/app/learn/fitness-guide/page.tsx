import Link from 'next/link';
import { CheckCircle2, HeartPulse } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Pre-Trek Fitness & Altitude Preparation Guide',
  description:
    'Cardio stamina benchmarks, strength conditioning, hydration habits, and acclimatisation protocols recommended by Universal Camper Head of Fitness Deepak Chhetri.',
  path: '/learn/fitness-guide',
});

export default function FitnessGuidePage() {
  return (
    <>
      <PageBanner
        eyebrow="Learn · Conditioning & Acclimatisation"
        title="Fitness & High-Altitude Preparation Guide"
        subtitle="Begin structured aerobic and leg conditioning 4–6 weeks ahead of departure so your lungs and knees enjoy every summit morning."
        image="/images/official/expedition-everest-3-passes.jpg"
        imageAlt="Trekker navigating high Himalayan snow ridge"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Learn', href: '/blogs' },
          { name: 'Fitness Guide', href: '/learn/fitness-guide' },
        ]}
      />

      <section className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <p className="font-mono text-xs font-bold uppercase text-primary">Beginner Trails</p>
            <h2 className="mt-2 text-lg font-bold text-ink">Easy &amp; Easy-Moderate</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Target 4 km brisk walk or jog in under 32 minutes before departure, plus 20 minutes of
              stair climbs twice weekly.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-6">
            <p className="font-mono text-xs font-bold uppercase text-primary">Pass Crossings</p>
            <h2 className="mt-2 text-lg font-bold text-ink">Moderate Treks</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Target 5 km continuous run in 30–33 minutes, squats, lunges, and practice hikes with a
              7–8 kg loaded daypack.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-6">
            <p className="font-mono text-xs font-bold uppercase text-primary">16,000+ ft Routes</p>
            <h2 className="mt-2 text-lg font-bold text-ink">Difficult Expeditions</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Prior high-altitude trek above 14,000 ft, 8–10 km aerobic conditioning, core work, and
              8 weeks progressive incline training.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
            <HeartPulse className="h-5 w-5 text-primary" />
            <span>Acclimatisation &amp; Trail Habits We Enforce</span>
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
            {[
              'Maintain steady conversational breathing pace—never race early camp climbs.',
              'Hydrate 3–4 litres daily along the trail and keep electrolyte intake consistent.',
              'Disclose any asthma, hypertension, cardiac, or respiratory history truthfully prior to booking.',
              'Participate in twice-daily camp oximeter and symptom checks led by Universal Camper field staff.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/suggest-trek"
              className="rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              Find a Trek Matching My Fitness
            </Link>
            <Link
              href="/about/safety-certifications"
              className="rounded-lg border border-border bg-canvas px-5 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted"
            >
              View Safety Protocols
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
