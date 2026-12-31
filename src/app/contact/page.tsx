import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getCompanyInfo } from '@/lib/repositories/company.repository';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Contact Universal Camper | Noida & Kolkata Offices',
  description:
    'Reach Universal Camper operations desk on +91 8777208318 / +91 9330542026, WhatsApp, or visit our Sector 63 Noida and Newtown Kolkata offices.',
  path: '/contact',
});

export default function ContactPage() {
  const company = getCompanyInfo();
  const waHref = `https://wa.me/${company.contacts.whatsappNumber}`;

  return (
    <>
      <PageBanner
        eyebrow="Operations & Guest Desk"
        title="Contact Universal Camper"
        subtitle="Speak directly with our expedition planners for batch availability, fitness checks, customized dates, or corporate group quotes."
        image="/images/generated/trek_kashmir_lakes_1796889133971.jpg"
        imageAlt="Alpine lakes valley in the Himalayas"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Contact', href: '/contact' },
        ]}
      />

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
            <h2 className="text-xl font-bold text-ink">Direct Channels</h2>
            <div className="mt-5 space-y-4 text-sm text-ink-muted">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">Phone Numbers</p>
                  {company.contacts.phones.map((p) => (
                    <a
                      key={p}
                      href={`tel:${p.replace(/\s+/g, '')}`}
                      className="block hover:text-primary"
                    >
                      {p}
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">Email Support</p>
                  <a
                    href={`mailto:${company.contacts.emails.general}`}
                    className="block hover:text-primary"
                  >
                    {company.contacts.emails.general}
                  </a>
                  <a
                    href={`mailto:${company.contacts.emails.support}`}
                    className="block hover:text-primary"
                  >
                    {company.contacts.emails.support}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">Office Hours</p>
                  <p>{company.contacts.hours}</p>
                </div>
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                <MessageCircle className="h-4 w-4" />
                Message on WhatsApp (+91 8777208318)
              </a>
            </div>
          </div>

          <div className="space-y-4">
            {company.offices.map((office) => (
              <div
                key={office.label}
                className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-5 shadow-xs"
              >
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h3 className="text-sm font-bold text-ink">{office.label}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{office.address}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            enquiryType="contact"
            heading="Message Our Expedition Planners"
            showOrganizationField
          />
        </div>
      </section>

      {/* Full-Width Location Map Section */}
      <section className="w-full pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-border shadow-xs">
            <iframe
              title="Universal Camper Kolkata Office Location"
              src="https://maps.google.com/maps?q=Universal%20Camper%2C%20Street%20Number%20622%2C%20Action%20Area%20IIB%2C%20Reckjoani%2C%20Kolkata%2C%20West%20Bengal%20700161&t=&z=11&ie=UTF8&iwloc=&output=embed"
              className="h-[420px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}
