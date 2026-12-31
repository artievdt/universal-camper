'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { InfiniteScrollSentinel } from '@/components/common/InfiniteScrollSentinel';
import { SafeImage } from '@/components/common/SafeImage';
import { fetchBlogsPaginated } from '@/lib/services/blog.service';
import type { BlogArticle } from '@/types/domain';

interface BlogsClientProps {
  initialBlogs: BlogArticle[];
}

const PAGE_LIMIT = 9;
const FALLBACK_IMG = '/images/generated/hero_himalayan_expedition_1796889133929.jpg';

export function BlogsClient({ initialBlogs }: BlogsClientProps) {
  const {
    data,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ['blogs-catalog'],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetchBlogsPaginated({ page: pageParam, limit: PAGE_LIMIT }, signal),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialData:
      initialBlogs.length > 0
        ? {
            pages: [
              {
                blogs: initialBlogs,
                total: initialBlogs.length,
                page: 1,
                limit: PAGE_LIMIT,
                hasNextPage: false,
              },
            ],
            pageParams: [1],
          }
        : undefined,
    staleTime: 2 * 60 * 1000,
  });

  const blogs = data?.pages.flatMap((p) => p.blogs) ?? initialBlogs;

  if (isLoading && blogs.length === 0) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface-muted" />
        ))}
      </div>
    );
  }

  return (
    <>
      {blogs.length > 0 ? (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((post) => (
              <article
                key={post.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-primary/40"
              >
                <Link href={`/blogs/${post.slug}`} className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
                  <SafeImage
                    src={post.coverImage || FALLBACK_IMG}
                    alt={post.imageAlt || post.title}
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>
                      {post.category} · {post.readTimeMinutes} min read
                    </span>
                  </p>

                  <h2 className="mt-2 font-display text-lg font-bold text-ink group-hover:text-primary">
                    <Link href={`/blogs/${post.slug}`}>{post.title}</Link>
                  </h2>

                  <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{post.excerpt}</p>

                  <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4 text-xs">
                    <span className="font-medium text-ink">{post.author}</span>

                    <Link
                      href={`/blogs/${post.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                    >
                      Read Article
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <InfiniteScrollSentinel
            hasNextPage={Boolean(hasNextPage)}
            isFetchingNextPage={isFetchingNextPage}
            isError={isFetchNextPageError}
            onLoadMore={() => void fetchNextPage()}
            loadedCount={blogs.length}
            label="articles"
          />
        </>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-12 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-primary/60" />
          <h3 className="mt-3 font-display text-lg font-bold text-ink">
            Field Notes &amp; Guides Coming Soon
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            No published articles are available from the live blog feed yet. In the meantime,
            explore our fitness, packing, and best-time-to-visit guides.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/learn/fitness-guide"
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Fitness Guide
            </Link>
            <Link
              href="/learn/packing-checklist"
              className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
            >
              Packing Checklist
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
