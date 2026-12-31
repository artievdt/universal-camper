import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy | Universal Camper',
  description:
    'Learn how Universal Camper collects, stores, and protects trekker registration, medical declaration, and payment records.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageBanner
        eyebrow="Legal & Compliance"
        title="Privacy Policy"
        subtitle="How Universal Camper safeguards participant details, permit records, emergency contacts, and payment references."
        image="/images/generated/trek_valley_flowers_1796889135538.jpg"
        imageAlt="Alpine wildflower trail in Garhwal Himalayas"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Privacy Policy', href: '/privacy-policy' },
        ]}
      />

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 text-sm leading-relaxed text-ink-muted sm:px-6 lg:px-8">
        <section>
          <h2 className="text-xl font-bold text-ink">1. Information We Collect</h2>
          <p className="mt-2">
            When you reserve a trek, submit an enquiry, or create a trekker profile on Universal
            Camper (universalcamper.org), we collect participant names, phone numbers, email
            addresses, age/gender details, emergency contact numbers, government ID types required
            for forest/inner-line permits, and medical declarations relevant to mountain safety.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">2. Payments &amp; Razorpay Security</h2>
          <p className="mt-2">
            All card, UPI, and NetBanking credentials are processed directly over encrypted Razorpay
            checkout infrastructure. Universal Camper never stores raw card numbers, CVVs, or UPI
            PINs on our application servers; we store only transaction references and verified GST
            totals.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">3. Operational Sharing &amp; Retention</h2>
          <p className="mt-2">
            Participant permit records are shared strictly as required with forest checkposts,
            Uttarakhand Tourism / Nepal trekking authorities, licensed guides, and emergency rescue
            coordinators. We do not sell personal data to third-party advertisers.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">4. Contact for Data Requests</h2>
          <p className="mt-2">
            To update or delete stored profile information, write to{' '}
            <a href="mailto:support@universalcamper.org" className="font-semibold text-primary">
              support@universalcamper.org
            </a>
            .
          </p>
        </section>
      </article>
    </>
  );
}
