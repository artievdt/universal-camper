/* eslint-disable @typescript-eslint/no-explicit-any */
export type ParticleTheme = 'snow' | 'gold-dust' | 'mist' | 'petals';

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  particleTheme: ParticleTheme;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export type TrekDifficulty =
  'Easy' | 'Easy-Moderate' | 'Moderate' | 'Moderate-Difficult' | 'Difficult';

export type TrekRegionSlug =
  'uttarakhand' | 'himachal-pradesh' | 'jammu-kashmir' | 'west-bengal' | 'nepal';

export type TrekSeason = 'Winter' | 'Spring' | 'Summer' | 'Monsoon' | 'Autumn' | 'Year-Round';

export type TrekDurationBucket = 'weekend' | '4-to-6-days' | '7-plus-days';

export type TrekThemeSlug = 'beginner' | 'snow' | 'lakes-meadows' | 'high-passes';

export interface ItineraryDay {
  day: number;
  title: string;
  altitudeFt?: string;
  summary: string;
}

export interface TrekFaq {
  question: string;
  answer: string;
}

export interface TrekCoordinates {
  lat: number;
  lon: number;
  locationLabel: string;
}

export interface TrekHighlight {
  key: string;
  value: string;
}

export interface Trek {
  price: any;
  overview: unknown;
  difficulty: unknown;
  heroImage: any;
  itinerary: any;
  startingPriceInr: null;
  faqs: any;
  baseCamp: any;
  coordinates: { lat: any; lon: any; locationLabel: any };
  region: string;
  featured: unknown;
  slug: string;
  regionSlug: string;
  _id: string;
  name: string;
  slugUrl: string;
  countryId: string;
  grade: string;
  highlights: TrekHighlight[];
  status: boolean;
  trekStatus: string;
  createdAt: string;
  badge?: string;
  longDescription?: string;
  shortDescription?: string;
  thumbnail?: string;
  stateId?: string;
  createdBy?: string;
}

export type BatchStatus = 'Open' | 'Filling Fast' | 'Full';

export interface TrekBatch {
  batchId: string;
  trekSlug: string;
  trekName: string;
  region: string;
  regionSlug: TrekRegionSlug;
  departureDateIso: string;
  returnDateIso: string;
  month: string;
  durationDays: number;
  availableSeats: number;
  priceInr: number | null;
  status: BatchStatus;
  pickupPoint: string;
}

export interface TrailUpdate {
  id: string;
  trekSlug: string;
  trekName: string;
  region: string;
  postedDate: string;
  conditionSummary: string;
  advisoryLevel: 'Normal' | 'Snow Alert' | 'Weather Watch';
  details: string;
}

export interface LiveWeatherPoint {
  trekSlug: string;
  locationLabel: string;
  region: string;
  lat: number;
  lon: number;
  temperatureC: number;
  windSpeedKmh: number;
  weatherCode: number;
  weatherLabel: string;
  dailyMinC: number;
  dailyMaxC: number;
  fetchedAtIso: string;
  source: 'open-meteo-live' | 'unavailable';
}

export interface TourPackage {
  slug: 'corporate' | 'customized' | 'group' | 'school-college';
  title: string;
  subtitle: string;
  heroImage: string;
  description: string;
  highlights: string[];
  sampleItineraries: {
    name: string;
    duration: string;
    region: string;
    summary: string;
  }[];
  faqs: TrekFaq[];
}

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  tags: string[];
  publishedDate: string;
  readTimeMinutes: number;
  author: string;
  authorRole: string;
  excerpt: string;
  coverImage: string;
  imageAlt: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  relatedTrekSlugs: string[];
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  legalWebsite: string;
  foundedYear: number;
  motto: string;
  googleReviewsUrl: string;
  director: {
    name: string;
    role: string;
    email: string;
    climbingSince: number;
    bio: string;
    photo: string;
    notableExpeditions: string[];
    certificateImage: string;
    certificateLabel: string;
  };
  teamMembers: {
    name: string;
    role: string;
    bio: string;
    photo: string;
    certificateImage?: string;
    certificateLabel?: string;
  }[];
  certifications: {
    title: string;
    description: string;
  }[];
  registrationProofs: {
    title: string;
    subtitle: string;
    image: string;
  }[];
  trustedPartners: {
    name: string;
    logo: string;
  }[];
  expeditionHighlightsGallery: {
    title: string;
    image: string;
  }[];
  verifiedTestimonials: {
    author: string;
    headline: string;
    quote: string;
    trekName?: string;
  }[];
  offices: {
    label: string;
    address: string;
    city: string;
  }[];
  contacts: {
    phones: string[];
    emails: {
      general: string;
      support: string;
    };
    whatsappNumber: string;
    hours: string;
  };
  socials: {
    label: string;
    url: string;
  }[];
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  authProvider: 'email-otp' | 'phone-otp' | 'google';
  emergencyContactName: string;
  emergencyContactPhone: string;
  bloodGroup?: string;
  city?: string;
}

export interface TravellerInput {
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  idType: 'Aadhaar' | 'Passport' | 'Driving Licence' | 'Voter ID';
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export type BookingPaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export interface BookingRecord {
  bookingReference: string;
  userId: string;
  trekSlug: string;
  trekName: string;
  batchId: string;
  departureDateIso: string;
  packageOption: 'base-to-base' | 'transit-hub-pickup';
  travellerCount: number;
  offloadBackpack: boolean;
  travellers: TravellerInput[];
  baseAmountInr: number | null;
  gstAmountInr: number | null;
  totalAmountInr: number | null;
  policyAcceptedAtIso: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentStatus: BookingPaymentStatus;
  paymentMode: 'razorpay-live' | 'razorpay-sandbox-mock';
  receiptEmailSent: boolean;
  createdAtIso: string;
}
