import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/common/JsonLd';
import { PageBanner } from '@/components/common/PageBanner';
import { BlogDetailClient } from '@/components/blogs/BlogDetailClient';

import { getAllTreks } from '@/lib/repositories/trek.repository';
import { buildArticleJsonLd, buildPageMetadata } from '@/lib/seo';
import { getAllBlogs, getBlogBySlug } from '@/lib/repositories/blog.repository';

export async function generateStaticParams() {
  const blogs = await getAllBlogs();

  return blogs.map((blog) => ({
    slug: blog.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getBlogBySlug(slug);

  if (!article) {
    return buildPageMetadata({
      title: 'Article Not Found',
      description: 'Requested trekking guide not found.',
      path: `/blogs/${slug}`,
    });
  }

  return buildPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/blogs/${article.slug}`,
    image: article.coverImage,
    type: 'article',
    keywords: article.tags,
  });
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const article = await getBlogBySlug(slug);

  if (!article) {
    notFound();
  }

  const allTreks = await getAllTreks();

  const relatedTreks = allTreks.filter((trek) => article.relatedTrekSlugs.includes(trek.slug));

  return (
    <>
      <JsonLd data={buildArticleJsonLd(article)} />

      <PageBanner
        eyebrow={`${article.category} · ${article.readTimeMinutes} Min Read`}
        title={article.title}
        subtitle={`By ${article.author} (${article.authorRole}) · Published ${article.publishedDate}`}
        image={article.coverImage}
        imageAlt={article.imageAlt}
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Blogs', href: '/blogs' },
          {
            name: article.title,
            href: `/blogs/${article.slug}`,
          },
        ]}
      />

      <BlogDetailClient slug={slug} initialArticle={article} relatedTreks={relatedTreks} />
    </>
  );
}
