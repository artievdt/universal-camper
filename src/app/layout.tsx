import type { Metadata } from 'next';
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/common/JsonLd';
import { TrustedPartnersSection } from '@/components/common/TrustAndReviewsSection';
import { WhatsAppFloatingButton } from '@/components/common/WhatsAppFloatingButton';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { getAllBatches } from '@/lib/repositories/batch.repository';
import { getCompanyInfo } from '@/lib/repositories/company.repository';
import { getAllTreks } from '@/lib/repositories/trek.repository';
import { buildOrganizationJsonLd, buildWebsiteJsonLd, getSiteUrl } from '@/lib/seo';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Universal Camper | Guided Himalayan Treks & Expeditions Since 2018',
    template: '%s | Universal Camper',
  },
  description:
    'Discover yourself with Universal Camper. Guided Himalayan treks, Everest expeditions, corporate offsites, and custom mountain journeys led by UTDB, NIM & NATHM certified teams.',
  openGraph: {
    title: 'Universal Camper | Guided Himalayan Treks & Expeditions',
    description:
      'Explore Uttarakhand, Himachal, Kashmir, West Bengal, and Nepal treks with certified mountaineering leaders.',
    siteName: 'Universal Camper',
    type: 'website',
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const company = getCompanyInfo();
  const [allTreks, allBatches] = await Promise.all([getAllTreks(), getAllBatches()]);
  const leavingSoonBatches = allBatches.filter((b) => b.status !== 'Full').slice(0, 4);
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-canvas font-sans text-ink antialiased"
      >
        <JsonLd data={[buildOrganizationJsonLd(company), buildWebsiteJsonLd()]} />
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}

        <QueryProvider>
          <AuthProvider>
            <Header
              company={company}
              popularTreks={allTreks}
              leavingSoonBatches={leavingSoonBatches}
            />
            <main className="flex-1">{children}</main>

            <TrustedPartnersSection />
            <Footer />
            <WhatsAppFloatingButton />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
