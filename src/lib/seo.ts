import type { Metadata } from 'next';
import type { BlogArticle, CompanyInfo, Trek, TrekBatch } from '@/types/domain';

const DEFAULT_OG_IMAGE = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    'https://universalcamper.org'
  ).replace(/\/$/, '');
}

function toAbsoluteSeoImage(input: string | undefined, siteUrl: string): string {
  if (!input) return `${siteUrl}${DEFAULT_OG_IMAGE}`;
  const trimmed = input.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.includes('data:image/')) {
    return `${siteUrl}${DEFAULT_OG_IMAGE}`;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${siteUrl}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  type?: 'website' | 'article';
  noIndex?: boolean;
}): Metadata {
  const siteUrl = getSiteUrl();
  const normalizedPath = input.path.startsWith('/') ? input.path : `/${input.path}`;
  const canonicalUrl = `${siteUrl}${normalizedPath === '/' ? '' : normalizedPath}`;
  const ogImage = toAbsoluteSeoImage(input.image, siteUrl);

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: input.noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonicalUrl,
      siteName: 'Universal Camper',
      locale: 'en_IN',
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
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: company.name,
    url: siteUrl,
    logo: `${siteUrl}/assets/aistudio/Universal-camper-Logo-1_0905e824.webp`,
    image: `${siteUrl}${DEFAULT_OG_IMAGE}`,
    foundingDate: String(company.foundedYear),
    description: company.tagline,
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
    priceRange: '₹₹',
  };
}

export function buildWebsiteJsonLd(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Universal Camper',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/treks?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; href: string }[]
): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.href.startsWith('/') ? item.href : `/${item.href}`}`,
    })),
  };
}

export function buildFaqJsonLd(
  faqs: { question: string; answer: string }[]
): Record<string, unknown> | null {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

export function buildTrekJsonLd(trek: Trek, batches: TrekBatch[] = []): Record<string, unknown>[] {
  const siteUrl = getSiteUrl();
  const trekUrl = `${siteUrl}/treks/${trek.slug}`;
  const imageUrl = toAbsoluteSeoImage(trek.heroImage, siteUrl);

  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristTrip',
      name: trek.name,
      description: trek.overview,
      touristType: trek.difficulty,
      url: trekUrl,
      image: imageUrl,
      provider: {
        '@type': 'TravelAgency',
        name: 'Universal Camper',
        url: siteUrl,
      },
      ...(trek.itinerary && trek.itinerary.length > 0
        ? {
            itinerary: trek.itinerary.map(
              (day: { day: number; title: string; summary: string }) => ({
                '@type': 'ListItem',
                position: day.day,
                name: `Day ${day.day}: ${day.title}`,
                description: day.summary,
              })
            ),
          }
        : {}),
      ...(trek.startingPriceInr !== null && trek.startingPriceInr > 0
        ? {
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: trek.startingPriceInr,
              availability: 'https://schema.org/InStock',
              url: `${siteUrl}/booking?trek=${encodeURIComponent(trek.slug)}`,
            },
          }
        : {}),
    },
  ];

  const faqLd = buildFaqJsonLd(trek.faqs || []);
  if (faqLd) schemas.push(faqLd);

  for (const batch of batches.slice(0, 5)) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: `${trek.name} — ${batch.month} Departure`,
      startDate: batch.departureDateIso,
      endDate: batch.returnDateIso,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: {
        '@type': 'Place',
        name: trek.baseCamp || trek.region || 'Himalayas, India',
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
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: toAbsoluteSeoImage(article.coverImage, siteUrl),
    datePublished: article.publishedDate,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Universal Camper',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/assets/aistudio/Universal-camper-Logo-1_0905e824.webp`,
      },
    },
    mainEntityOfPage: `${siteUrl}/blogs/${article.slug}`,
  };
}
