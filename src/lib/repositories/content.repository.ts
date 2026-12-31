import toursData from '@/mocks/data/tours.json';
import updatesData from '@/mocks/data/updates.json';
import type { TourPackage, TrailUpdate } from '@/types/domain';

const ALL_TOURS = toursData as TourPackage[];
const ALL_UPDATES = updatesData as TrailUpdate[];

export async function getAllTours(): Promise<TourPackage[]> {
  return ALL_TOURS;
}

export async function getTourBySlug(slug: string): Promise<TourPackage | null> {
  return ALL_TOURS.find((t) => t.slug === slug) ?? null;
}

export async function getAllTrailUpdates(): Promise<TrailUpdate[]> {
  return [...ALL_UPDATES].sort((a, b) => b.postedDate.localeCompare(a.postedDate));
}
