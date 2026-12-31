import type { MetadataRoute } from 'next';
import { getAllTours } from '@/lib/repositories/content.repository';
import { getAllTreks } from '@/lib/repositories/trek.repository';
import { getSiteUrl } from '@/lib/seo';
import { getAllBlogs } from '@/lib/repositories/blog.repository';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl().replace(/\/$/, '');
  const now = new Date();

  const [treks, blogs, tours] = await Promise.all([getAllTreks(), getAllBlogs(), getAllTours()]);

  const staticRoutes = [
    '/',
    '/treks',
    '/upcoming-treks',
    '/suggest-trek',
    '/trek-updates',
    '/blogs',
    '/learn/best-time-to-visit',
    '/learn/packing-checklist',
    '/learn/fitness-guide',
    '/learn/faqs',
    '/about',
    '/about/safety-certifications',
    '/about/awards-reviews',
    '/careers',
    '/contact',
    '/booking',
    '/privacy-policy',
    '/terms-conditions',
    '/booking-and-refund-policies',
    '/treks/category/season/winter',
    '/treks/category/season/summer',
    '/treks/category/season/monsoon',
    '/treks/category/season/autumn',
    '/treks/category/location/uttarakhand',
    '/treks/category/location/himachal-pradesh',
    '/treks/category/location/jammu-kashmir',
    '/treks/category/location/west-bengal',
    '/treks/category/location/nepal',
    '/treks/category/difficulty/easy',
    '/treks/category/difficulty/moderate',
    '/treks/category/theme/beginner',
    '/treks/category/theme/snow',
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '/' || route === '/upcoming-treks' ? 'daily' : 'weekly',
    priority: route === '/' ? 1 : route.startsWith('/treks') ? 0.9 : 0.7,
  }));

  for (const trek of treks) {
    entries.push({
      url: `${baseUrl}/treks/${trek.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    });
  }

  for (const tour of tours) {
    entries.push({
      url: `${baseUrl}/tours/${tour.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  }

  for (const blog of blogs) {
    entries.push({
      url: `${baseUrl}/blogs/${blog.slug}`,
      lastModified: new Date(blog.publishedDate),
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  }

  return entries;
}
