import Link from 'next/link';
import { ArrowRight, Compass, Mountain } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-primary">
        <Compass className="h-8 w-8" />
      </div>
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">
        Trail Not Found · 404
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Looks like this ridge isn&apos;t on our map
      </h1>
      <p className="mt-4 max-w-xl text-base text-ink-muted">
        The trek, departure, or article you requested may have moved. Explore our verified Himalayan
        routes or return to base camp.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/treks"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Mountain className="h-4 w-4" />
          Browse All Treks
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:bg-surface-muted"
        >
          Back to Homepage
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
