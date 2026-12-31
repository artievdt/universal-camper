import { apiGet } from '@/lib/api/api-client';
import type { TrailUpdate } from '@/types/domain';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Fetches live trail updates from assumed endpoint GET /api/v1/trek-updates/web.
 */
export async function fetchTrailUpdates(
  params: { page?: number; limit?: number } = {},
  signal?: AbortSignal
): Promise<{ items: TrailUpdate[]; total: number; hasNextPage: boolean }> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  try {
    const response = await apiGet<unknown>('trek-updates/web', {
      params: { page, limit },
      signal,
    });
    const root = isRecord(response) ? response : {};
    const list = Array.isArray(root.data)
      ? root.data
      : Array.isArray(response)
        ? response
        : [];
    const items = list.filter(isRecord).map((row, idx) => ({
      id: String(row._id ?? row.id ?? idx),
      trekSlug: String(row.trekSlug ?? ''),
      trekName: String(row.trekName ?? row.title ?? 'Trail Advisory'),
      region: String(row.region ?? row.state ?? ''),
      postedDate: String(row.postedDate ?? row.createdAt ?? '').slice(0, 10),
      conditionSummary: String(row.conditionSummary ?? row.summary ?? ''),
      advisoryLevel:
        row.advisoryLevel === 'Snow Alert' || row.advisoryLevel === 'Weather Watch'
          ? row.advisoryLevel
          : 'Normal',
      details: String(row.details ?? row.description ?? ''),
    })) as TrailUpdate[];
    const total = Number(root.count ?? items.length);
    return { items, total, hasNextPage: page * limit < total };
  } catch {
    return { items: [], total: 0, hasNextPage: false };
  }
}
