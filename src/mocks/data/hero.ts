import { HeroSlide } from '@/types/domain';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-himalaya',
    eyebrow: 'Since 2018 · UTDB Registered & NIM-Led',
    title: "It's Not The Mountain We Conquer, But Conquer Ourselves",
    subtitle:
      'Small-batch Himalayan treks and Nepal high-pass expeditions guided by certified mountaineers and search-and-rescue specialists.',
    image: '/images/generated/hero_himalayan_expedition_1796889133929.jpg',
    imageAlt: 'Trekkers walking across high alpine ridge under golden Himalayan sunrise',
    particleTheme: 'gold-dust',
    primaryCtaLabel: 'Explore All Treks',
    primaryCtaHref: '/treks',
    secondaryCtaLabel: 'Book Upcoming Batch',
    secondaryCtaHref: '/upcoming-treks',
  },
  {
    id: 'slide-winter',
    eyebrow: 'Winter Snow Season · Uttarakhand',
    title: 'Kedarkantha & Kuari Pass Winter Snow Summits',
    subtitle:
      'Guided frozen lake trails out of Sankri and Joshimath with alpine dome camps, microspikes, and experienced camp kitchens.',
    image: '/images/generated/trek_kedarkantha_snow_1796889134491.jpg',
    imageAlt: 'Snowy winter ridgeline ascending toward Kedarkantha peak',
    particleTheme: 'snow',
    primaryCtaLabel: 'Explore Winter Treks',
    primaryCtaHref: '/treks/category/season/winter',
    secondaryCtaLabel: 'Reserve Seat Now',
    secondaryCtaHref: '/booking?trek=kedarkantha-trek',
  },
  {
    id: 'slide-everest',
    eyebrow: 'Nepal Khumbu Operations · NATHM Grade A',
    title: 'Everest Base Camp & Three High Passes Expeditions',
    subtitle:
      'Led by Nepal Head of Operations Dipak Kulung Rai alongside seasoned Sherpa support from Kathmandu and Lukla.',
    image: '/images/generated/trek_everest_base_1796889135834.jpg',
    imageAlt: 'High-altitude stone trail toward Everest massif in Khumbu Nepal',
    particleTheme: 'mist',
    primaryCtaLabel: 'View Everest Expeditions',
    primaryCtaHref: '/treks/category/location/nepal',
    secondaryCtaLabel: 'Request Custom Dates',
    secondaryCtaHref: '/tours/customized',
  },
  {
    id: 'slide-meadows',
    eyebrow: 'Summer & Monsoon Alpine Valleys',
    title: 'Kashmir Great Lakes, Hampta Pass & Valley of Flowers',
    subtitle:
      'Traverse glacial passes, high turquoise tarns, and UNESCO botanical sanctuaries in Ladakh, Himachal, and Garhwal.',
    image: '/images/generated/trek_kashmir_lakes_1796889133971.jpg',
    imageAlt: 'Turquoise alpine lake surrounded by rugged Kashmir peaks',
    particleTheme: 'petals',
    primaryCtaLabel: 'Explore Alpine Lakes',
    primaryCtaHref: '/treks/category/theme/lakes-meadows',
    secondaryCtaLabel: 'Suggest Me a Trek',
    secondaryCtaHref: '/suggest-trek',
  },
];
