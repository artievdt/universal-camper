/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from 'next';
import type { BlogArticle, CompanyInfo, Trek, TrekBatch } from '@/types/domain';

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || process.env.APP_URL || 'https://universalcamper.org';
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  type?: 'website' | 'article';
}): Metadata {
  const siteUrl = getSiteUrl().replace(/\/$/, '');
  const canonicalUrl = `${siteUrl}${input.path.startsWith('/') ? input.path : `/${input.path}`}`;
  const ogImage = input.image
    ? input.image.startsWith('http')
      ? input.image
      : `${siteUrl}${input.image}`
    : `${siteUrl}/images/generated/hero_himalayan_expedition_1796889133929.jpg`;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonicalUrl,
      siteName: 'Universal Camper',
      type: input.type || 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: input.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd(company: CompanyInfo): Record<string, unknown> {
  const siteUrl = getSiteUrl().replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: company.name,
    url: siteUrl,
    logo: `${siteUrl}/assets/aistudio/Universal-camper-Logo-1_0905e824.webp`,
    foundingDate: String(company.foundedYear),
    founder: {
      '@type': 'Person',
      name: company.director.name,
    },
    telephone: company.contacts.phones[0],
    email: company.contacts.emails.general,
    sameAs: company.socials.map((s) => s.url),
    address: company.offices.map((o) => ({
      '@type': 'PostalAddress',
      streetAddress: o.address,
      addressLocality: o.city,
      addressCountry: 'IN',
    })),
  };
}

export function buildWebsiteJsonLd(): Record<string, unknown> {
  const siteUrl = getSiteUrl().replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Universal Camper',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/treks?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; href: string }[]
): Record<string, unknown> {
  const siteUrl = getSiteUrl().replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.href}`,
    })),
  };
}

export function buildTrekJsonLd(trek: Trek, batches: TrekBatch[]): Record<string, unknown>[] {
  const siteUrl = getSiteUrl().replace(/\/$/, '');
  const trekUrl = `${siteUrl}/treks/${trek.slug}`;

  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristTrip',
      name: trek.name,
      description: trek.overview,
      touristType: trek.difficulty,
      url: trekUrl,
      image: `${siteUrl}${trek.heroImage}`,
      itinerary: trek.itinerary.map((day: { day: any; title: any; summary: any }) => ({
        '@type': 'ListItem',
        position: day.day,
        name: `Day ${day.day}: ${day.title}`,
        description: day.summary,
      })),
      offers:
        trek.startingPriceInr !== null
          ? {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: trek.startingPriceInr,
              availability: 'https://schema.org/InStock',
              url: `${siteUrl}/booking?trek=${trek.slug}`,
            }
          : undefined,
    },
  ];

  if (trek.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: trek.faqs.map((f: { question: any; answer: any }) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
  }

  for (const batch of batches.slice(0, 3)) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: `${trek.name} — ${batch.month} Departure`,
      startDate: batch.departureDateIso,
      endDate: batch.returnDateIso,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: {
        '@type': 'Place',
        name: trek.baseCamp,
      },
      organizer: {
        '@type': 'Organization',
        name: 'Universal Camper',
        url: siteUrl,
      },
    });
  }

  return schemas;
}

export function buildArticleJsonLd(article: BlogArticle): Record<string, unknown> {
  const siteUrl = getSiteUrl().replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: `${siteUrl}${article.coverImage}`,
    datePublished: article.publishedDate,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Universal Camper',
    },
    mainEntityOfPage: `${siteUrl}/blogs/${article.slug}`,
  };
}
