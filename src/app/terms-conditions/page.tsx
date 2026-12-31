import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Terms & Conditions | Universal Camper',
  description:
    'Participant conduct, mountain leadership authority, itinerary weather adjustments, and booking terms for Universal Camper expeditions.',
  path: '/terms-conditions',
});

export default function TermsConditionsPage() {
  return (
    <>
      <PageBanner
        eyebrow="Legal & Safety Terms"
        title="Terms & Conditions"
        subtitle="Mutual commitments between trekkers and Universal Camper ensuring safe alpine conduct and fair expedition management."
        image="/images/official/expedition-everest-3-passes.jpg"
        imageAlt="Everest Three High Passes ridgeline trail"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Terms & Conditions', href: '/terms-conditions' },
        ]}
      />

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 text-sm leading-relaxed text-ink-muted sm:px-6 lg:px-8">
        <section>
          <h2 className="text-xl font-bold text-ink">1. Authority of Trek Leaders</h2>
          <p className="mt-2">
            Mountain weather and trail hazards evolve rapidly. The assigned Universal Camper Trek
            Leader holds final authority on summit turn-back times, camp shifts, acclimatisation
            halts, and medical descents in the interest of team safety.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">2. Medical Disclosure &amp; Fitness</h2>
          <p className="mt-2">
            Trekkers must disclose chronic respiratory, cardiac, orthopedic, or high-altitude
            conditions prior to departure and carry valid government photo identification at base
            camp checkposts.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">3. Environmental &amp; Camp Conduct</h2>
          <p className="mt-2">
            Alcohol, recreational substances, littering, and disturbing mountain wildlife or local
            communities are strictly prohibited across all campsites. Participants agree to carry
            back non-biodegradable waste per Leave-No-Trace discipline.
          </p>
        </section>
      </article>
    </>
  );
}
