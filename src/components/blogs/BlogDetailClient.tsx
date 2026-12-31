'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Mountain,
  Share2,
  Tag,
  UserRound,
} from 'lucide-react';

import { SafeImage } from '@/components/common/SafeImage';
import { fetchBlogBySlug } from '@/lib/services/blog.service';
import type { BlogArticle, Trek } from '@/types/domain';
import { TrekCard } from '@/components/treks/TrekCard';

interface BlogDetailClientProps {
  slug: string;
  initialArticle: BlogArticle;
  relatedTreks: Trek[];
}

export function BlogDetailClient({ slug, initialArticle, relatedTreks }: BlogDetailClientProps) {
  const {
    data: fetchedArticle,
    isFetching,
    isError,
  } = useQuery<BlogArticle | null>({
    queryKey: ['blog-detail', slug],
    queryFn: () => fetchBlogBySlug(slug),
    initialData: initialArticle,
    placeholderData: (prev) => prev,
  });

  const article = fetchedArticle ?? initialArticle;

  const formattedDate = new Date(`${article.publishedDate}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Sharing cancelled or unavailable.
    }
  };

  return (
    <div className={`transition-opacity duration-300 ${isFetching ? 'opacity-80' : ''}`}>
      {isError && (
        <div className="mx-auto max-w-7xl px-4 pt-4 text-sm text-red-500">
          Unable to refresh article. Showing available content.
        </div>
      )}

      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Journal
        </Link>
      </div>

      {/* Article heading */}
      <header className="mx-auto max-w-5xl px-4 pb-8 pt-9 text-center sm:px-6 sm:pt-12 lg:pb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
          <Mountain className="h-3.5 w-3.5" />
          {article.category}
        </div>

        <h1 className="mx-auto mt-6 max-w-4xl text-3xl font-extrabold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[52px]">
          {article.title}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-ink-muted sm:text-base sm:leading-8">
          {article.excerpt}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-medium text-ink-muted sm:text-sm">
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            {formattedDate}
          </span>

          <span className="hidden h-1 w-1 rounded-full bg-border sm:block" />

          <span className="inline-flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-primary" />
            {article.readTimeMinutes} min read
          </span>

          <span className="hidden h-1 w-1 rounded-full bg-border sm:block" />

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 transition hover:text-primary"
          >
            <Share2 className="h-4 w-4 text-primary" />
            Share
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="group relative h-[280px] overflow-hidden rounded-2xl bg-surface sm:h-[420px] lg:h-[560px]">
          <SafeImage
            src={article.coverImage}
            alt={article.imageAlt}
            priority
            sizes="100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-9 lg:p-12">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-xl text-white">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                  Universal Camper · Field Notes
                </span>
                <p className="mt-3 text-xl font-bold leading-snug sm:text-2xl">
                  Stories, insights and inspiration from the mountains.
                </p>
              </div>

              <div className="hidden items-center gap-3 rounded-full border border-white/20 bg-black/20 px-4 py-3 backdrop-blur-md sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                  <Mountain className="h-5 w-5 text-white" />
                </div>
                <div className="text-white">
                  <p className="text-xs font-bold">Explore the Himalayas</p>
                  <p className="mt-0.5 text-[10px] text-white/70">Discover beyond the ordinary</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Article content */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
          {/* Main article */}
          <article className="min-w-0">
            {/* Author information */}
            <div className="flex flex-wrap items-center justify-between gap-5 border-b border-border pb-7">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">{article.author}</p>
                  <p className="mt-1 text-xs text-ink-muted">{article.authorRole}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
                <BookOpen className="h-4 w-4 text-primary" />
                {article.readTimeMinutes} minute reading
              </div>
            </div>

            {/* Intro highlight */}
            <div className="relative my-9 overflow-hidden rounded-2xl bg-primary/[0.06] p-6 sm:p-8">
              <div className="absolute -right-5 -top-8 opacity-[0.07]">
                <Mountain className="h-36 w-36 text-primary" />
              </div>

              <div className="relative">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                  Before you begin
                </span>

                <p className="mt-3 text-base font-medium leading-8 text-ink sm:text-lg">
                  {article.excerpt}
                </p>
              </div>
            </div>

            {/* Contents on mobile */}
            <div className="mb-10 rounded-xl border border-border p-5 lg:hidden">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                In this article
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {article.sections.map((section, index) => (
                  <a
                    key={section.heading}
                    href={`#section-${index + 1}`}
                    className="flex items-start gap-3 text-sm font-medium text-ink-muted transition hover:text-primary"
                  >
                    <span className="font-bold text-primary">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {section.heading}
                  </a>
                ))}
              </div>
            </div>

            {/* Article sections */}
            <div className="space-y-12">
              {article.sections.map((section, index) => (
                <section key={section.heading} id={`section-${index + 1}`} className="scroll-mt-24">
                  <div className="mb-6 flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-white shadow-sm">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <div>
                      <h2 className="text-xl font-extrabold leading-snug text-ink sm:text-2xl">
                        {section.heading}
                      </h2>
                      <div className="mt-3 h-1 w-12 rounded-full bg-primary" />
                    </div>
                  </div>

                  <div className="space-y-5 text-[15px] leading-8 text-ink-muted sm:text-base">
                    {section.paragraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>

                  {section.bullets && section.bullets.length > 0 && (
                    <div className="mt-7 rounded-2xl border border-border bg-surface p-5 sm:p-7">
                      <h3 className="flex items-center gap-2 text-sm font-extrabold text-ink">
                        <CheckCircle2 className="h-5 w-5 text-primary" />
                        Key Takeaways
                      </h3>

                      <ul className="mt-5 space-y-4">
                        {section.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-3 text-sm leading-7 text-ink-muted"
                          >
                            <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                              <Check className="h-3 w-3 text-primary" />
                            </span>
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              ))}
            </div>

            {/* Tags */}
            {article.tags?.length > 0 && (
              <div className="mt-14 border-t border-border pt-8">
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Tag className="h-4 w-4 text-primary" />
                  Related Topics
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border px-4 py-2 text-xs font-medium text-ink-muted transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Article footer */}
            <div className="mt-12 rounded-2xl bg-surface p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-lg font-extrabold text-ink">Enjoyed this field guide?</p>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">
                    Explore more stories and travel inspiration from our trekking journal.
                  </p>
                </div>

                <Link
                  href="/blogs"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                >
                  Explore More
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>

          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl border border-border bg-surface p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                  Article Guide
                </p>

                <h3 className="mt-2 text-lg font-extrabold text-ink">In This Article</h3>

                <div className="mt-6 space-y-5">
                  {article.sections.map((section, index) => (
                    <a
                      key={section.heading}
                      href={`#section-${index + 1}`}
                      className="group flex items-start gap-3 text-sm leading-6 text-ink-muted transition hover:text-primary"
                    >
                      <span className="font-bold text-primary">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="group-hover:underline">{section.heading}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-primary p-6 text-white">
                <div className="absolute -right-8 -top-8 opacity-10">
                  <Mountain className="h-40 w-40" />
                </div>

                <div className="relative">
                  <Mountain className="h-8 w-8" />

                  <h3 className="mt-5 text-xl font-extrabold">
                    Your next mountain story starts here.
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-white/80">
                    Find your next Himalayan adventure with Universal Camper.
                  </p>

                  <Link
                    href="/treks"
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-bold text-primary transition hover:bg-white/90"
                  >
                    Discover Treks
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Related treks */}
      {relatedTreks.length > 0 && (
        <section className="border-t border-border bg-surface py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                  Keep Exploring
                </p>

                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Explore Related Treks
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-ink-muted">
                  Turn your inspiration into an unforgettable Himalayan experience.
                </p>
              </div>

              <Link
                href="/treks"
                className="inline-flex items-center gap-2 text-sm font-bold text-primary transition hover:gap-3"
              >
                View All Treks
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedTreks.map((trek) => (
                <TrekCard key={trek._id} trek={trek} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
