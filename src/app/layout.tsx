import type { Metadata } from 'next';
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { JsonLd } from '@/components/common/JsonLd';
import { TrustedPartnersSection } from '@/components/common/TrustAndReviewsSection';
import { WhatsAppFloatingButton } from '@/components/common/WhatsAppFloatingButton';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { CartProvider } from '@/components/providers/CartProvider';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { WishlistProvider } from '@/components/providers/WishlistProvider';
import { getCompanyInfo } from '@/lib/config/site';
import { buildOrganizationJsonLd, buildWebsiteJsonLd, getSiteUrl } from '@/lib/seo';
import { getAllTreks } from '@/lib/services/trek.service';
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
    default: 'Universal Camper | Guided Himalayan Treks & Expeditions',
    template: '%s | Universal Camper',
  },
  description:
    'Book certified Himalayan treks and high-altitude expeditions across Uttarakhand, Himachal Pradesh, Kashmir, and Nepal led by UTDB, NIM & NATHM trained leaders.',
  keywords: [
    'Himalayan treks',
    'Universal Camper',
    'guided trekking India',
    'Uttarakhand treks',
    'Himachal Pradesh treks',
    'Nepal expeditions',
    'Everest Base Camp',
    'Kedarkantha trek',
    'Hampta Pass trek',
  ],
  openGraph: {
    title: 'Universal Camper | Guided Himalayan Treks & Expeditions',
    description:
      'Safe, eco-conscious Himalayan treks across India and Nepal led by certified mountaineering teams.',
    siteName: 'Universal Camper',
    type: 'website',
    images: [
      {
        url: '/images/generated/hero_himalayan_expedition_1796889133929.jpg',
        width: 1200,
        height: 630,
        alt: 'Universal Camper Himalayan Expedition',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Universal Camper | Guided Himalayan Treks & Expeditions',
    description:
      'Safe, eco-conscious Himalayan treks across India and Nepal led by certified mountaineering teams.',
    images: ['/images/generated/hero_himalayan_expedition_1796889133929.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const company = getCompanyInfo();
  const allTreks = await getAllTreks();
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
          <ToastProvider>
            <AuthProvider>
              <WishlistProvider>
                <CartProvider>
                  <Header
                    company={company}
                    popularTreks={allTreks}
                    leavingSoonBatches={[]}
                  />
                  <main className="flex-1">{children}</main>
                  <TrustedPartnersSection />
                  <Footer />
                  <CartDrawer />
                  <WhatsAppFloatingButton />
                </CartProvider>
              </WishlistProvider>
            </AuthProvider>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
