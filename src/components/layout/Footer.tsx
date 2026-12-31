import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { getCompanyInfo } from '@/lib/config/site';
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaTwitter,
  FaWhatsapp,
  FaTelegramPlane,
  FaPinterestP,
  FaGlobe,
} from 'react-icons/fa';

export function Footer() {
  const company = getCompanyInfo();

  const socialIcons: Record<string, React.ElementType> = {
    facebook: FaFacebookF,
    instagram: FaInstagram,
    youtube: FaYoutube,
    linkedin: FaLinkedinIn,
    twitter: FaTwitter,
    x: FaTwitter,
    whatsapp: FaWhatsapp,
    telegram: FaTelegramPlane,
    pinterest: FaPinterestP,
  };

  function getSocialIcon(label: string, url: string) {
    const value = `${label} ${url}`.toLowerCase();
    const key = Object.keys(socialIcons).find((name) => value.includes(name));
    return key ? socialIcons[key] : FaGlobe;
  }

  return (
    <footer className="border-t border-white/10 bg-primary-dark text-secondary-light">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <img
                src="/assets/aistudio/Universal-camper-Logo-1_0905e824.webp"
                alt="Universal Camper"
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-secondary-light/85">
              {company.motto} Founded in {company.foundedYear}, Universal Camper organizes
              certified, Leave-No-Trace Himalayan treks across India and Nepal.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {company.socials.map((s) => {
                const SocialIcon = getSocialIcon(s.label, s.url);
                return (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Universal Camper on ${s.label}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:border-accent hover:bg-accent"
                  >
                    <SocialIcon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Explore Treks</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/treks" className="transition hover:text-white">
                  All Treks
                </Link>
              </li>
              <li>
                <Link href="/upcoming-treks" className="transition hover:text-white">
                  Upcoming Departures
                </Link>
              </li>
              <li>
                <Link href="/treks/category/season/winter" className="transition hover:text-white">
                  Winter Snow Treks
                </Link>
              </li>
              <li>
                <Link href="/treks/category/grade/easy" className="transition hover:text-white">
                  Beginner Friendly
                </Link>
              </li>
              <li>
                <Link href="/suggest-trek" className="transition hover:text-white">
                  Suggest Me a Trek
                </Link>
              </li>
              <li>
                <Link href="/trek-updates" className="transition hover:text-white">
                  Weather &amp; Updates
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Company &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="transition hover:text-white">
                  About Us &amp; Team
                </Link>
              </li>
              <li>
                <Link href="/about/safety-certifications" className="transition hover:text-white">
                  Safety &amp; Certifications
                </Link>
              </li>
              <li>
                <Link href="/about/awards-reviews" className="transition hover:text-white">
                  Awards &amp; Reviews
                </Link>
              </li>
              <li>
                <Link href="/tours/corporate" className="transition hover:text-white">
                  Corporate &amp; Custom Tours
                </Link>
              </li>
              <li>
                <Link href="/careers" className="transition hover:text-white">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-conditions" className="transition hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/booking-and-refund-policies" className="transition hover:text-white">
                  Refund Policies
                </Link>
              </li>
            </ul>
          </div>

          {/* Offices */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Offices &amp; Desk
            </h3>
            <div className="mt-4 space-y-3 text-xs leading-relaxed">
              {company.offices.map((office) => (
                <div key={office.label} className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-white">{office.label}</p>
                    <p>{office.address}</p>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-1">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <span className="tabular-nums">{company.contacts.phones.join(' / ')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <a href={`mailto:${company.contacts.emails.general}`} className="hover:text-white">
                  {company.contacts.emails.general}
                </a>
              </div>
              <div className="pt-2">
                <img
                  src="/images/official/partner-download.png"
                  alt="Accepted online payment methods"
                  className="h-8 w-auto rounded bg-white/95 px-2 py-1 object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-secondary sm:flex-row">
          <p>
            © {new Date().getFullYear()} {company.name}. UTDB Reg. No. UTTR/UTTARKASHI/13-2022/005582.
          </p>
          <p>{company.contacts.hours}</p>
        </div>
      </div>
    </footer>
  );
}
