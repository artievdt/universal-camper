'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';

import { fetchBlogs } from '@/lib/services/blog.service';
import type { BlogArticle } from '@/types/domain';

interface BlogsClientProps {
  initialBlogs: BlogArticle[];
}

export function BlogsClient({ initialBlogs }: BlogsClientProps) {
  const { data, isFetching, isError } = useQuery<{ blogs: BlogArticle[]; total: number }>({
    queryKey: ['blogs-catalog'],
    queryFn: fetchBlogs,
    placeholderData: (prev) => prev,
  });

  const blogs = data?.blogs ?? initialBlogs;
  return (
    <>
      {isError && (
        <p className="mb-4 text-sm text-red-500">
          Unable to refresh blogs. Showing available articles.
        </p>
      )}

      {blogs.length > 0 ? (
        <div
          className={`grid gap-6 transition-opacity duration-200 md:grid-cols-2 lg:grid-cols-3 ${
            isFetching ? 'opacity-60' : 'opacity-100'
          }`}
        >
          {blogs.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-xs transition hover:border-primary/40"
            >
              <Link href={`/blogs/${post.slug}`} className="aspect-[16/10] overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.imageAlt}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>
                    {post.category} · {post.readTimeMinutes} min read
                  </span>
                </p>

                <h2 className="mt-2 text-lg font-bold text-ink group-hover:text-primary">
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
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-12 text-center">
          <h3 className="text-lg font-bold text-ink">No blogs available</h3>
          <p className="mt-2 text-sm text-ink-muted">
            Please check back later for new articles and guides.
          </p>
        </div>
      )}
    </>
  );
}
