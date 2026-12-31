'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  Languages,
  MapPin,
  RefreshCw,
  UserCheck,
} from 'lucide-react';

import { CareerApplicationForm } from '@/components/forms/CareerApplicationForm';
import {
  fetchCareers,
  getCareerAge,
  getCareerExperience,
  getCareerLanguages,
  getCareerListItems,
  getCareerQualification,
  getCareerTitle,
  type CareerOpening,
} from '@/lib/services/career.service';

const INITIAL_VISIBLE_COUNT = 4;
const LOAD_MORE_STEP = 4;

type FormattedBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

/**
 * Safely parses plain text, markdown-style lines, or basic HTML descriptions
 * into structured React-renderable blocks (headings, paragraphs, bullet lists).
 */
function parseFormattedDescription(raw?: string): FormattedBlock[] {
  if (!raw || typeof raw !== 'string') {
    return [];
  }

  let normalized = raw.trim();
  if (!normalized) {
    return [];
  }

  // Convert common HTML block tags into line/list markers so we render safely as React nodes.
  if (/<[a-z][\s\S]*>/i.test(normalized)) {
    normalized = normalized
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<\s*\/?(?:p|div|section|article)\b[^>]*>/gi, '\n\n')
      .replace(/<\s*h[1-6]\b[^>]*>/gi, '\n## ')
      .replace(/<\s*\/h[1-6]\s*>/gi, '\n\n')
      .replace(/<\s*li\b[^>]*>/gi, '\n- ')
      .replace(/<\s*\/(?:li|ul|ol)\s*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");
  }

  const lines = normalized.split(/\r?\n/);
  const blocks: FormattedBlock[] = [];
  let pendingList: string[] = [];
  let pendingParagraph: string[] = [];

  const flushParagraph = () => {
    if (pendingParagraph.length > 0) {
      blocks.push({ type: 'paragraph', text: pendingParagraph.join(' ') });
      pendingParagraph = [];
    }
  };

  const flushList = () => {
    if (pendingList.length > 0) {
      blocks.push({ type: 'list', items: pendingList });
      pendingList = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    // Markdown or converted HTML heading
    const headingMatch = line.match(/^#{1,6}\s+(.+)$/);
    if (headingMatch?.[1]) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'heading', text: headingMatch[1].trim() });
      continue;
    }

    // Bullet or numbered list item
    const bulletMatch = line.match(/^(?:[-*•●]|\d+[.)])\s+(.+)$/);
    if (bulletMatch?.[1]) {
      flushParagraph();
      pendingList.push(bulletMatch[1].trim());
      continue;
    }

    // Short standalone heading ending with a colon (e.g. "Key Highlights:")
    if (line.endsWith(':') && line.length <= 64 && !line.includes('. ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'heading', text: line.slice(0, -1).trim() });
      continue;
    }

    flushList();
    pendingParagraph.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}

function FormattedText({ text }: { text?: string }) {
  const blocks = useMemo(() => parseFormattedDescription(text), [text]);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 text-sm leading-relaxed text-ink-muted">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <h4 key={index} className="pt-1 text-sm font-bold text-ink">
              {block.text}
            </h4>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={index} className="space-y-1.5 pl-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}

function CareerCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-surface p-6">
      <div className="h-5 w-2/3 rounded bg-surface-muted" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-12 rounded-lg bg-surface-muted" />
        <div className="h-12 rounded-lg bg-surface-muted" />
        <div className="h-12 rounded-lg bg-surface-muted" />
        <div className="h-12 rounded-lg bg-surface-muted" />
      </div>
      <div className="mt-5 space-y-2">
        <div className="h-3.5 w-full rounded bg-surface-muted" />
        <div className="h-3.5 w-5/6 rounded bg-surface-muted" />
        <div className="h-3.5 w-3/4 rounded bg-surface-muted" />
      </div>
      <div className="mt-6 h-10 w-32 rounded-lg bg-surface-muted" />
    </div>
  );
}

function CareerCard({
  career,
  onApply,
}: {
  career: CareerOpening;
  onApply: (roleTitle: string) => void;
}) {
  const title = getCareerTitle(career) || 'Open Position';
  const age = getCareerAge(career);
  const qualification = getCareerQualification(career);
  const experience = getCareerExperience(career);
  const languages = getCareerLanguages(career);
  const location = typeof career.location === 'string' ? career.location.trim() : '';
  const employmentType =
    typeof career.employmentType === 'string'
      ? career.employmentType.trim()
      : typeof career.jobType === 'string'
        ? career.jobType.trim()
        : typeof career.type === 'string'
          ? career.type.trim()
          : '';

  const responsibilities = getCareerListItems(career.responsibilities);
  const requirements = getCareerListItems(career.requirements);

  const metaItems = [
    { label: 'Age', value: age, icon: UserCheck },
    { label: 'Qualification', value: qualification, icon: GraduationCap },
    { label: 'Experience', value: experience, icon: Clock },
    { label: 'Languages', value: languages, icon: Languages },
  ].filter((item) => Boolean(item.value));

  return (
    <article className="rounded-2xl border border-border bg-surface p-6 shadow-xs transition hover:border-primary/40 hover:shadow-md">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/80 pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <Briefcase className="h-3 w-3" />
              Open Role
            </span>

            {employmentType && (
              <span className="rounded-full border border-border bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                {employmentType}
              </span>
            )}

            {location && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {location}
              </span>
            )}
          </div>

          <h3 className="mt-3 text-xl font-bold text-ink">{title}</h3>
        </div>

        <button
          type="button"
          onClick={() => onApply(title)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover sm:text-sm"
        >
          Apply Now
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Dynamic Metadata */}
      {metaItems.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metaItems.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border border-border/80 bg-canvas px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </div>
              <p className="mt-1 text-xs font-medium text-ink sm:text-sm">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Description */}
      {career.description && (
        <div className="mt-5">
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">
            Role Description
          </h4>
          <FormattedText text={career.description} />
        </div>
      )}

      {/* Responsibilities & Requirements */}
      {(responsibilities.length > 0 || requirements.length > 0) && (
        <div className="mt-6 grid gap-6 border-t border-border/80 pt-5 md:grid-cols-2">
          {responsibilities.length > 0 && (
            <div>
              <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-primary">
                Responsibilities
              </h4>
              <ul className="space-y-2 text-sm text-ink-muted">
                {responsibilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {requirements.length > 0 && (
            <div>
              <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-primary">
                Requirements
              </h4>
              <ul className="space-y-2 text-sm text-ink-muted">
                {requirements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function CareersListClient() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [selectedRoleTitle, setSelectedRoleTitle] = useState<string | undefined>(undefined);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const formSectionRef = useRef<HTMLDivElement | null>(null);

  const {
    data: careers = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<CareerOpening[]>({
    queryKey: ['careers-web'],
    queryFn: ({ signal }) => fetchCareers(signal),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const visibleCareers = useMemo(() => careers.slice(0, visibleCount), [careers, visibleCount]);
  const hasMore = visibleCount < careers.length;

  const roleOptions = useMemo(() => {
    const titles = careers.map(getCareerTitle).filter(Boolean);
    return Array.from(new Set(titles));
  }, [careers]);

  // Progressive scroll-based loading with IntersectionObserver (no duplicate API calls)
  useEffect(() => {
    if (!hasMore || isLoading || isError) {
      return;
    }

    const node = sentinelRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, careers.length));
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, isLoading, isError, careers.length]);

  const handleApply = (roleTitle: string) => {
    setSelectedRoleTitle(roleTitle);
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      {/* Open Positions Section */}
      <section aria-labelledby="open-positions-heading">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Current Openings
            </p>
            <h2
              id="open-positions-heading"
              className="mt-1 text-2xl font-bold text-ink sm:text-3xl"
            >
              Explore Open Roles
            </h2>
          </div>

          {!isLoading && !isError && careers.length > 0 && (
            <span className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink">
              Showing {visibleCareers.length} of {careers.length}{' '}
              {careers.length === 1 ? 'Role' : 'Roles'}
            </span>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-5">
            {Array.from({ length: 3 }).map((_, idx) => (
              <CareerCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && isError && (
          <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-ink-muted" />
            <h3 className="mt-4 text-lg font-bold text-ink">Unable to load career openings</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              Something went wrong while fetching open positions. Please try again.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && careers.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-primary/70" />
            <h3 className="mt-4 text-lg font-bold text-ink">No open positions right now</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
              We don&apos;t have any active job listings at the moment, but you can still submit a
              general application below for upcoming expeditions.
            </p>
          </div>
        )}

        {/* Dynamic Career Cards */}
        {!isLoading && !isError && visibleCareers.length > 0 && (
          <div className="space-y-6">
            {visibleCareers.map((career) => (
              <CareerCard key={career._id} career={career} onApply={handleApply} />
            ))}

            {/* IntersectionObserver sentinel */}
            {hasMore && (
              <div
                ref={sentinelRef}
                className="flex items-center justify-center py-6 text-xs font-medium text-ink-muted"
              >
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                Loading more positions...
              </div>
            )}
          </div>
        )}
      </section>

      {/* Existing Application Flow */}
      <section
        id="career-application-form"
        ref={formSectionRef}
        className="grid scroll-mt-28 gap-10 border-t border-border pt-12 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-5">
          <h2 className="text-2xl font-bold text-ink">Who Thrives on Our Expeditions</h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            Every Universal Camper departure depends on calm judgment in shifting weather, genuine
            camaraderie with solo and first-time trekkers, and strict respect for fragile alpine
            ecosystems.
          </p>

          <ul className="space-y-3 text-sm text-ink-muted">
            {[
              'Trek Leaders with NIM, HMI, ABVIMAS, or NATHM mountaineering certification',
              'Wilderness First Aid & search-and-rescue specialists',
              'Local high-altitude guides across Uttarakhand, Himachal, Kashmir & Nepal',
              'Logistics, gear store, and guest-support coordinators in Noida & Kolkata',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <CareerApplicationForm
            key={selectedRoleTitle || 'default'}
            selectedRoleTitle={selectedRoleTitle}
            roleOptions={roleOptions.length > 0 ? roleOptions : undefined}
          />
        </div>
      </section>
    </div>
  );
}
