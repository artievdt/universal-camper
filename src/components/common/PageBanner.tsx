import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { JsonLd } from '@/components/common/JsonLd';
import { SafeImage } from '@/components/common/SafeImage';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { getImageUrl } from '@/lib/helper';

export interface BreadcrumbItem {
  name: string;
  href: string;
}

interface PageBannerProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  image?: string;
  imageAlt: string;
  breadcrumbs: BreadcrumbItem[];
}

const DEFAULT_BANNER = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

export function PageBanner({
  title,
  subtitle,
  eyebrow,
  image,
  imageAlt,
  breadcrumbs,
}: PageBannerProps) {
  const safeImage = getImageUrl(image) || DEFAULT_BANNER;

  return (
    <section className="relative overflow-hidden bg-primary-dark text-white">
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <div className="absolute inset-0">
        <SafeImage
          src={safeImage}
          alt={imageAlt}
          priority
          sizes="100vw"
          className="object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-dark via-primary-dark/70 to-primary-dark/50" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-secondary-light"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${crumb.href}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-secondary" />}
                {isLast ? (
                  <span className="font-medium text-white" aria-current="page">
                    {crumb.name}
                  </span>
                ) : (
                  <Link href={crumb.href} className="transition hover:text-white">
                    {crumb.name}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>

        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary-light sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
