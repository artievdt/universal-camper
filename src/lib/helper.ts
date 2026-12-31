export const capitalizeLabel = (label: string) =>
  label.replace(/\b\w/g, (char) => char.toUpperCase());

export const capitalizeOptions = (options: { label: string; value: string }[]) =>
  options.map((option) => ({
    ...option,
    label: capitalizeLabel(option.label),
  }));

export function getImageUrl(image?: string | null): string {
  if (!image || typeof image !== 'string') return '';

  return image.trim();
}
