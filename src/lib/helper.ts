import { getImageSrc } from '@/lib/image';

export const capitalizeLabel = (label: string): string =>
  label.replace(/\b\w/g, (char) => char.toUpperCase());

export const capitalizeOptions = (options: { label: string; value: string }[]) =>
  options.map((option) => ({
    ...option,
    label: capitalizeLabel(option.label),
  }));

export function getImageUrl(image?: string | null): string {
  return getImageSrc(image);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildTrekHref(trek: { slugUrl?: string; slug?: string; _id?: string }): string {
  const slug = trek.slugUrl?.trim() || trek.slug?.trim() || trek._id?.trim() || 'trek';
  const id = trek._id?.trim();
  return id ? `/treks/${encodeURIComponent(slug)}?${id}` : `/treks/${encodeURIComponent(slug)}`;
}

export function formatDifficultyLabel(grade?: string | null): string {
  if (!grade) return '';
  return grade
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

export function safeExternalUrl(url?: string | null): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return '#';
}
