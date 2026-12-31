import type { MetadataRoute } from 'next';
import { TOUR_PROGRAMS } from '@/lib/config/site';
import { getSiteUrl } from '@/lib/seo';
import { fetchBlogs } from '@/lib/services/blog.service';
import { getAllTreks } from '@/lib/services/trek.service';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const [treks, blogsRes] = await Promise.all([getAllTreks(), fetchBlogs()]);
  const blogs = blogsRes.blogs;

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
    '/privacy-policy',
    '/terms-conditions',
    '/booking-and-refund-policies',
    '/treks/category/season/winter',
    '/treks/category/season/spring',
    '/treks/category/season/summer',
    '/treks/category/season/monsoon',
    '/treks/category/season/autumn',
    '/treks/category/grade/easy',
    '/treks/category/grade/moderate',
    '/treks/category/grade/difficult',
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route === '/' ? '' : route}`,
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

  for (const tour of TOUR_PROGRAMS) {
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
      lastModified: blog.publishedDate ? new Date(blog.publishedDate) : now,
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  }

  return entries;
}
