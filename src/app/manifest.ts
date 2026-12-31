import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Universal Camper',
    short_name: 'Universal Camper',
    description:
      'Guided Himalayan treks, high-altitude expeditions, and sustainable outdoor adventures across India and Nepal.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f8faf8',
    theme_color: '#1b4332',
    icons: [
      {
        src: '/assets/aistudio/Universal-camper-Logo-1_0905e824.webp',
        sizes: '512x512',
        type: 'image/webp',
      },
    ],
  };
}
