import { apiGet } from '@/lib/api/api-client';

export interface CareerOpening {
  _id: string;
  id?: string;
  title?: string;
  jobTitle?: string;
  name?: string;
  role?: string;
  age?: string | number;
  ageLimit?: string | number;
  qualification?: string;
  qualifications?: string;
  education?: string;
  experience?: string;
  languages?: string | string[];
  language?: string | string[];
  description?: string;
  responsibilities?: string | string[];
  requirements?: string | string[];
  location?: string;
  department?: string;
  employmentType?: string;
  jobType?: string;
  type?: string;
  salary?: string;
  status?: boolean | string;
  createdAt?: string;
  [key: string]: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractCareerArray(response: unknown): CareerOpening[] {
  let current: unknown = response;

  // Supports common API shapes:
  // [] | { data: [] } | { data: { careers: [] } } | { data: { items: [] } } | { results: [] }
  for (let i = 0; i < 4; i += 1) {
    if (Array.isArray(current)) {
      return current.filter(isRecord).map((item, index) => ({
        ...item,
        _id:
          typeof item._id === 'string' && item._id.trim()
            ? item._id
            : typeof item.id === 'string' && item.id.trim()
              ? item.id
              : `career-${index}`,
      })) as CareerOpening[];
    }

    if (!isRecord(current)) {
      return [];
    }

    if (Array.isArray(current.careers)) {
      current = current.careers;
      continue;
    }

    if (Array.isArray(current.items)) {
      current = current.items;
      continue;
    }

    if (Array.isArray(current.results)) {
      current = current.results;
      continue;
    }

    if (Array.isArray(current.jobs)) {
      current = current.jobs;
      continue;
    }

    if (current.data !== undefined) {
      current = current.data;
      continue;
    }

    return [];
  }

  return [];
}

/**
 * Fetches public career openings (no auth token required).
 * GET /careers/web
 */
export async function fetchCareers(signal?: AbortSignal): Promise<CareerOpening[]> {
  const response = await apiGet<unknown>('careers/web', { signal });
  return extractCareerArray(response);
}

/* -------------------------------------------------------------------------- */
/* Field Accessor Helpers                                                     */
/* -------------------------------------------------------------------------- */

export function getCareerTitle(career: CareerOpening): string {
  const raw = career.jobTitle ?? career.title ?? career.name ?? career.role ?? '';
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getCareerAge(career: CareerOpening): string {
  const raw = career.age ?? career.ageLimit;
  if (raw === undefined || raw === null) return '';
  return String(raw).trim();
}

export function getCareerQualification(career: CareerOpening): string {
  const raw = career.qualification ?? career.qualifications ?? career.education ?? '';
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getCareerExperience(career: CareerOpening): string {
  const raw = career.experience ?? '';
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getCareerLanguages(career: CareerOpening): string {
  const raw = career.languages ?? career.language;
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === 'string' ? item.trim() : String(item)))
      .filter(Boolean)
      .join(', ');
  }
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getCareerListItems(value: string | string[] | undefined): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : String(item)))
      .filter(Boolean);
  }

  if (typeof value !== 'string') return [];

  const trimmed = value.trim();
  if (!trimmed) return [];

  // Strip basic HTML list wrappers if the API sends HTML strings
  if (/<li[\s>]/i.test(trimmed)) {
    return trimmed
      .split(/<\/li>/i)
      .map((part) => part.replace(/<[^>]+>/g, '').trim())
      .filter(Boolean);
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•●]|\d+[.)])\s+/, '').trim())
    .filter(Boolean);
}
