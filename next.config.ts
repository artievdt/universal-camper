
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',

  allowedDevOrigins: [
    'ais-dev-2vbb43hiiaguvg5hknpavn-288360464315.asia-southeast1.run.app',
    'ais-pre-2vbb43hiiaguvg5hknpavn-288360464315.asia-southeast1.run.app',
    '*.asia-southeast1.run.app',
    'localhost',
    '127.0.0.1',
  ],

  images: {
    unoptimized: false,

    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api-universal.evdtechnology.com',
        pathname: '/storage/**',
      },
    ],

    formats: ['image/avif', 'image/webp'],

    qualities: [75, 85],

    minimumCacheTTL: 86400,

    deviceSizes: [640, 750, 828, 1080, 1200, 1920],

    imageSizes: [64, 96, 128, 256, 384],
  },
};

export default nextConfig;
