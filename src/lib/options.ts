import { TrekDifficulty, TrekDuration, TrekMonth, TrekSeason, TrekSort } from '@/lib/enums';

import type { DropdownOption } from '@/components/common/CommonDropdown';

export const formatOptionLabel = (value: string): string => {
  return value
    .replace(/[-_]+/g, ' ')
    .toLowerCase()
    .replace(/\b[a-z]/g, (char) => char.toUpperCase());
};

export const capitalizeOptions = (options: DropdownOption[]): DropdownOption[] =>
  options.map((option) => ({
    ...option,
    label: formatOptionLabel(option.label),
  }));

export const TREK_MONTH_OPTIONS: DropdownOption[] = capitalizeOptions(
  Object.values(TrekMonth).map((month) => ({
    label: month,
    value: month,
  }))
);

export const TREK_SEASON_OPTIONS: DropdownOption[] = capitalizeOptions(
  Object.values(TrekSeason).map((season) => ({
    label: season,
    value: season,
  }))
);

// UI label is "Difficulty"; API query key sent to backend is "grade"
export const TREK_GRADE_OPTIONS: DropdownOption[] = capitalizeOptions(
  Object.values(TrekDifficulty).map((grade) => ({
    label: grade,
    value: grade,
  }))
);

export const TREK_DURATION_OPTIONS: DropdownOption[] = [
  { label: 'Weekend (2–3 Days)', value: TrekDuration.WEEKEND },
  { label: '4–6 Days', value: TrekDuration.FOUR_TO_SIX_DAYS },
  { label: '7+ Days', value: TrekDuration.SEVEN_PLUS_DAYS },
];

export const TREK_SORT_OPTIONS: DropdownOption[] = [
  { label: 'Featured', value: TrekSort.FEATURED },
  { label: 'Price: Low to High', value: TrekSort.PRICE_ASC },
  { label: 'Price: High to Low', value: TrekSort.PRICE_DESC },
  { label: 'Duration: Shortest First', value: TrekSort.DURATION_ASC },
  { label: 'Altitude: Highest First', value: TrekSort.ALTITUDE_DESC },
];
