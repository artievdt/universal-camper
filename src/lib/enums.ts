export enum TrekMonth {
  JANUARY = 'january',
  FEBRUARY = 'february',
  MARCH = 'march',
  APRIL = 'april',
  MAY = 'may',
  JUNE = 'june',
  JULY = 'july',
  AUGUST = 'august',
  SEPTEMBER = 'september',
  OCTOBER = 'october',
  NOVEMBER = 'november',
  DECEMBER = 'december',
}

export enum TrekSeason {
  WINTER = 'winter',
  SPRING = 'spring',
  SUMMER = 'summer',
  MONSOON = 'monsoon',
  AUTUMN = 'autumn',
}

export enum TrekLocation {
  UTTARAKHAND = 'uttarakhand',
  HIMACHAL_PRADESH = 'himachal-pradesh',
  JAMMU_KASHMIR = 'jammu-kashmir',
  WEST_BENGAL = 'west-bengal',
  NEPAL = 'nepal',
}

export enum TrekDifficulty {
  EASY = 'easy',
  MODERATE = 'moderate',
  DIFFICULT = 'difficult',
}

export enum TrekDuration {
  WEEKEND = 'weekend',
  FOUR_TO_SIX_DAYS = '4-to-6-days',
  SEVEN_PLUS_DAYS = '7-plus-days',
}

export enum TrekSort {
  FEATURED = 'featured',
  PRICE_ASC = 'price-asc',
  PRICE_DESC = 'price-desc',
  DURATION_ASC = 'duration-asc',
  ALTITUDE_DESC = 'altitude-desc',
}

export const BATCH_STATUS_OPTIONS = [
  { label: 'Open', value: 'Open' },
  { label: 'Filling Fast', value: 'Filling Fast' },
  { label: 'Full', value: 'Full' },
];
