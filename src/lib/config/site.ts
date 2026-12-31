import type { CompanyInfo, TourPackage } from '@/types/domain';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  'https://universalcamper.org'
).replace(/\/$/, '');

export const COMPANY_INFO: CompanyInfo = {
  name: 'Universal Camper',
  tagline: 'Discover Yourself With Us',
  legalWebsite: 'https://universalcamper.org/',
  foundedYear: 2018,
  motto: "It's not the mountain we conquer, but conquer ourselves.",
  googleReviewsUrl:
    'https://www.google.com/search?q=universalcamper#lrd=0x6b58f7b4945fcdb7:0xfb07bbe52e087b20,1,,,,',
  director: {
    name: 'Pratham Chatterjee',
    role: 'Founder & Director',
    email: 'Pratham.Chatterjee@universalcamper.org',
    climbingSince: 2008,
    bio: 'Began his adventure voyage in 2008 and has completed 23 treks and expeditions including three 6,000-meter peaks. Founded Universal Camper in 2018 with the vision that a trek into nature offers individuals a vital opportunity to clear their mindset and view life from a new perspective.',
    photo: '/images/official/director-pratham.png',
    notableExpeditions: [
      'Nanda Devi',
      'Stok Kangri',
      'Gaumukh Tapovan',
      'Chadar',
      'Black Peak (Kala Naag)',
      'Dhumdhar Kandi Pass',
    ],
    certificateImage: '/images/official/nim-pratham-certificate.jpg',
    certificateLabel:
      'Nehru Institute of Mountaineering (NIM) Uttarkashi — Advance Mountaineering Course (Grade A)',
  },
  teamMembers: [
    {
      name: 'Deepak Chhetri',
      role: 'Head of Guide & Fitness',
      bio: "Carrying forward his family's mountain legacy, Deepak became one of the youngest search and rescue team operators across the Himalayan range by age 23.",
      photo: '/images/official/team-deepak.png',
    },
    {
      name: 'Dipak Kulung Rai (Mickey Kulung)',
      role: 'Head of Operation – Nepal',
      bio: 'Top-ranked mountaineer with the Nepal Mountain Federation and certified NATHM Trekking Guide (Grade A). Completed major expeditions alongside Nims Dai and Migma Sherpa under Elite Exped.',
      photo: '/images/official/team-kulung.png',
      certificateImage: '/images/official/nathm-kulung-certificate.jpg',
      certificateLabel:
        'Government of Nepal (NATHM) — Trekking Guide Training Certificate (Grade A)',
    },
    {
      name: 'Survi Chauhan',
      role: 'Trek Leader',
      bio: 'Passionate and seasoned trek leader who has guided batches across Dhumdhar Kandi Pass, Bali Pass, Srikhand Mahadev, Hampta Pass, and Kedarkantha.',
      photo: '/images/official/team-survi.png',
    },
  ],
  certifications: [
    {
      title: 'Intensive Wilderness First Aid Training',
      description:
        'Our field leaders complete structured wilderness first-aid training and carry medical kits, pulse oximeters, stretchers, and oxygen cylinders.',
    },
    {
      title: 'Government-Authorized Trekking Guide Certificate',
      description:
        'Registered under the Uttarakhand Tourism Development Board (Reg. No. UTTR/UTTARKASHI/13-2022/005582) with government-certified trek guides.',
    },
    {
      title: 'Conservation & Biodiversity Training',
      description:
        'Committed to sustainable Leave-No-Trace trekking practices and responsible mountain ecosystem stewardship since 2018.',
    },
    {
      title: 'Rock Climbing & Skilled Rescue Training',
      description:
        'Certified technical rope, rock-craft, snow-craft, and Himalayan search-and-rescue preparedness across high mountain passes.',
    },
  ],
  registrationProofs: [
    {
      title: 'Uttarakhand Tourism Development Board',
      subtitle: 'Certificate of Registration (UTTR/UTTARKASHI/13-2022/005582)',
      image: '/images/official/utdb-registration-certificate.jpg',
    },
    {
      title: 'Nehru Institute of Mountaineering (NIM)',
      subtitle: 'Advance Course Grade A — Pratham Chatterjee',
      image: '/images/official/nim-pratham-certificate.jpg',
    },
    {
      title: 'Nepal Academy of Tourism & Hotel Management',
      subtitle: 'Trekking Guide Grade A — Dipak Kulung Rai',
      image: '/images/official/nathm-kulung-certificate.jpg',
    },
  ],
  trustedPartners: [
    { name: 'TripAdvisor Certificate of Excellence', logo: '/images/official/partner-1.png' },
    { name: 'Eco Tourism Australia', logo: '/images/official/partner-2.png' },
    { name: 'Nigeria Tourism Partner', logo: '/images/official/partner-3.png' },
    { name: 'Travel Aware (gov.uk)', logo: '/images/official/partner-4.png' },
    { name: 'AB GOV City', logo: '/images/official/partner-5.png' },
    { name: 'IATA', logo: '/images/official/partner-6.png' },
  ],
  expeditionHighlightsGallery: [
    {
      title: 'Everest 3 High Passes Expedition',
      image: '/images/official/expedition-everest-3-passes.jpg',
    },
    { title: 'Bali Pass Snow Crossing', image: '/images/official/expedition-bali-pass.jpg' },
    {
      title: 'Everest Base Camp (5,364 m)',
      image: '/images/official/expedition-ebc-5364m.jpg',
    },
    {
      title: 'Kedarkantha Trek Group',
      image: '/images/official/expedition-kedarkantha-group.jpg',
    },
  ],
  verifiedTestimonials: [],
  offices: [
    {
      label: 'Registered Office',
      address: 'Office No: LG-35B, D-233, D Block, Sector 63, Noida, Uttar Pradesh 201301',
      city: 'Noida, Uttar Pradesh',
    },
    {
      label: 'Branch Office',
      address: 'Street Number 622, Action Area IIB, Newtown, Kolkata, West Bengal 700161',
      city: 'Kolkata, West Bengal',
    },
  ],
  contacts: {
    phones: ['+91 8777208318', '+91 9330542026'],
    emails: {
      general: 'info@universalcamper.org',
      support: 'support@universalcamper.org',
    },
    whatsappNumber: '918777208318',
    hours: 'Monday – Saturday, 10:00 AM – 7:00 PM IST',
  },
  socials: [
    { label: 'Facebook', url: 'https://www.facebook.com/Universalcamper/' },
    { label: 'Instagram', url: 'https://www.instagram.com/universalCampers/' },
    { label: 'Twitter', url: 'https://twitter.com/camperUniversal/' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/company/universal-camper/' },
  ],
};

export const TOUR_PROGRAMS: TourPackage[] = [
  {
    slug: 'corporate',
    title: 'Corporate Tours & Offsite Expeditions',
    subtitle: 'Personalized, insurance-covered mountain retreats and team-building treks',
    heroImage: '/images/generated/hero_himalayan_expedition_1796889133929.jpg',
    description:
      'Universal Camper organizes structured corporate offsites across accessible Himalayan valleys and meadows—featuring end-to-end transport, verified campsites, corporate pricing tiers, insurance-covered itineraries, and wilderness-certified team leads.',
    highlights: [
      'Dedicated trek coordinator for end-to-end transport, stays, and meals',
      'Insurance-covered safety framework with Wilderness First Aid leaders',
      'Corporate group discounts and flexible itinerary support',
    ],
    sampleItineraries: [
      {
        name: 'Tungnath – Chandrashila Corporate Retreat',
        duration: '3 Days',
        region: 'Chopta, Uttarakhand',
        summary:
          'Weekend team-building trail with comfortable base cottages and guided summit hike.',
      },
      {
        name: 'Dayara Bugyal Alpine Meadow Offsite',
        duration: '4 Days',
        region: 'Raithal, Uttarkashi',
        summary: 'Gentle rolling bugyal trek designed for mixed fitness levels.',
      },
    ],
    faqs: [
      {
        question: 'What group sizes do you handle for corporate departures?',
        answer:
          'We customize departures from 10-person leadership teams up to 60+ company members with scaled guide-to-trekker ratios.',
      },
    ],
  },
  {
    slug: 'customized',
    title: 'Customized Private Treks & Tours',
    subtitle: 'Tailored departure dates, private camps, and pacing designed around your group',
    heroImage: '/images/generated/trek_kashmir_lakes_1796889133971.jpg',
    description:
      'Prefer your own dates, private transport from Delhi/Dehradun/Manali/Kathmandu, or custom acclimatisation days? Our operations team designs bespoke expeditions across every route we run.',
    highlights: [
      'Choose your exact departure dates outside fixed calendar batches',
      'Tailored pacing, private tented camps, and custom pickup vehicles',
      'Direct planning with certified mountaineering leadership',
    ],
    sampleItineraries: [
      {
        name: 'Private Kashmir Great Lakes Traverse',
        duration: '8 Days',
        region: 'Sonamarg, Kashmir',
        summary: 'Custom Srinagar pickup, private camp kitchen, and flexible photography halts.',
      },
      {
        name: 'Custom Everest Base Camp / Helicopter Return',
        duration: '12–14 Days',
        region: 'Khumbu, Nepal',
        summary: 'Managed by our Nepal operations desk with private Sherpa guide support.',
      },
    ],
    faqs: [
      {
        question: 'How early should we request a customized departure?',
        answer:
          'At least 3–4 weeks ahead for Uttarakhand/Himachal routes and 6–8 weeks ahead for Nepal or restricted permit treks.',
      },
    ],
  },
  {
    slug: 'group',
    title: 'Group Tours & Community Departures',
    subtitle: 'Structured fixed-departure groups welcoming solo travellers, friends, and clubs',
    heroImage: '/images/official/expedition-kedarkantha-group.jpg',
    description:
      'Join like-minded trekkers on fixed-departure batches across India and Nepal. Solo participants are seamlessly paired with safe, supportive mountain groups where gear, meals, and trail camaraderie are handled from day one.',
    highlights: [
      'Solo-friendly fixed departures with balanced group sizing',
      'Experienced trek leads, local guides, and nutritious vegetarian camp kitchen',
      'Transparent per-person tariffs with clear inclusions',
    ],
    sampleItineraries: [
      {
        name: 'Kedarkantha Winter Group Batch',
        duration: '5 Days',
        region: 'Sankri, Uttarakhand',
        summary: 'Classic snow summit group batch with Dehradun or Sankri reporting.',
      },
      {
        name: 'Hampta Pass Summer Group Crossover',
        duration: '5 Days',
        region: 'Manali, Himachal Pradesh',
        summary: 'High-energy valley crossing starting from Manali.',
      },
    ],
    faqs: [
      {
        question: 'Can solo trekkers join group tours?',
        answer:
          'Yes, a large share of Universal Camper participants join solo and connect with the group from pickup onward.',
      },
    ],
  },
  {
    slug: 'school-college',
    title: 'School & College Outdoor Programs',
    subtitle: 'Structured outdoor education, Leave-No-Trace discipline, and student safety',
    heroImage: '/images/generated/trek_valley_flowers_1796889135538.jpg',
    description:
      'Designed for student groups, university clubs, and youth organizations, our educational treks pair low-to-moderate altitude trails with biodiversity awareness, camp craft, and Wilderness First Aid supervision.',
    highlights: [
      'Age-appropriate altitude ceilings and gentle daily elevation gain',
      'Conservation, biodiversity, and basic camp-craft workshops',
      'Female trek leadership available alongside rescue-trained staff',
    ],
    sampleItineraries: [
      {
        name: 'Kheerganga Student Outdoor Trail',
        duration: '2–3 Days',
        region: 'Kasol, Himachal Pradesh',
        summary: 'Accessible beginner forest trek introducing Leave-No-Trace camping.',
      },
      {
        name: 'Deoriatal – Chopta Nature Study Trek',
        duration: '3–4 Days',
        region: 'Rudraprayag, Uttarakhand',
        summary: 'Ideal high-school and university mountain orientation program.',
      },
    ],
    faqs: [
      {
        question: 'Are female trek leaders available for student groups?',
        answer:
          'Yes, female leaders including Survi Chauhan and trained chaperones can be assigned on request.',
      },
    ],
  },
];

export function getCompanyInfo(): CompanyInfo {
  return COMPANY_INFO;
}

export function getTourProgramBySlug(slug: string): TourPackage | null {
  return TOUR_PROGRAMS.find((t) => t.slug === slug) ?? null;
}
