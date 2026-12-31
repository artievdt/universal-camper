import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import TrekCategoryClient from '@/components/treks/TrekCategoryClient';
import { buildPageMetadata } from '@/lib/seo';

type CategoryParams = {
  type: string;
  value: string;
};

const CATEGORY_FILTERS = [
  'month',
  'season',
  'location',
  'difficulty',
  'grade',
  'duration',
] as const;

type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

function formatTitleCase(value: string): string {
  return value
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function isCategoryFilter(type: string): type is CategoryFilter {
  return CATEGORY_FILTERS.includes(type as CategoryFilter);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<CategoryParams>;
}): Promise<Metadata> {
  const { type, value } = await params;

  const title = `${formatTitleCase(value)} Treks`;

  return buildPageMetadata({
    title,
    description: `Explore ${formatTitleCase(value)} treks.`,
    path: `/treks/category/${type}/${value}`,
    image: '/images/generated/hero_himalayan_expedition_1796889133929.jpg',
  });
}

export default async function TrekCategoryPage({ params }: { params: Promise<CategoryParams> }) {
  const { type, value } = await params;

  const normalizedType = type.toLowerCase();
  const normalizedValue = value.toLowerCase();

  if (!isCategoryFilter(normalizedType)) {
    notFound();
  }

  return <TrekCategoryClient type={normalizedType} value={normalizedValue} />;
}
