import { apiGet } from '@/lib/api/api-client';
import { getImageUrl } from '@/lib/helper';

export interface WebBanner {
  _id: string;
  name: string;
  image: string;
  description: string;
  sequence: number;
  slug: string;
}

interface BannerApiResponse {
  statusCode: number;
  message: string;
  count: number;
  data: WebBanner[];
}

export async function fetchWebBanners(signal?: AbortSignal): Promise<WebBanner[]> {
  try {
    const response = await apiGet<BannerApiResponse>('banners/web', {
      signal,
      params: { page: 1, limit: 20 },
      next: typeof window === 'undefined' ? { revalidate: 60 } : undefined,
    });

    return [...(response?.data ?? [])]
      .map((banner) => ({
        ...banner,
        image: getImageUrl(banner.image),
      }))
      .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
  } catch {
    return [];
  }
}
