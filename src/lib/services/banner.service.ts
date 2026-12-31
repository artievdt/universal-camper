import { apiGet } from '@/lib/api/api-client';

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

export async function fetchWebBanners(): Promise<WebBanner[]> {
  const response = await apiGet<BannerApiResponse>('/banners/web');

  return [...(response?.data ?? [])].sort((a, b) => a.sequence - b.sequence);
}
