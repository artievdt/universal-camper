'use client';

import { useEffect } from 'react';
import { trackViewTrek } from '@/lib/analytics';

export function TrekAnalyticsBeacon({
  slug,
  name,
  priceInr,
}: {
  slug: string;
  name: string;
  priceInr: number | null;
}) {
  useEffect(() => {
    trackViewTrek(slug, name, priceInr);
  }, [slug, name, priceInr]);

  return null;
}
