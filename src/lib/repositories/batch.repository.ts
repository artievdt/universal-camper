import batchesData from '@/mocks/data/batches.json';
import type { TrekBatch } from '@/types/domain';

export interface BatchFilterParams {
  trek?: string;
  month?: string;
  location?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

const globalForBatches = globalThis as typeof globalThis & {
  __ucBatchStore?: TrekBatch[];
};

function getBatchStore(): TrekBatch[] {
  if (!globalForBatches.__ucBatchStore) {
    globalForBatches.__ucBatchStore = structuredClone(batchesData as TrekBatch[]);
  }
  return globalForBatches.__ucBatchStore;
}

export async function getAllBatches(): Promise<TrekBatch[]> {
  return [...getBatchStore()].sort((a, b) => a.departureDateIso.localeCompare(b.departureDateIso));
}

export async function getBatchById(batchId: string): Promise<TrekBatch | null> {
  return getBatchStore().find((b) => b.batchId === batchId) ?? null;
}

export async function getBatchesForTrek(trekSlug: string): Promise<TrekBatch[]> {
  return (await getAllBatches()).filter((b) => b.trekSlug === trekSlug);
}

export async function filterBatches(params: BatchFilterParams = {}): Promise<TrekBatch[]> {
  const trek = params.trek?.trim().toLowerCase() ?? '';
  const month = params.month?.trim().toLowerCase() ?? '';
  const location = params.location?.trim().toLowerCase() ?? '';
  const status = params.status?.trim().toLowerCase() ?? '';
  const dateFrom = params.dateFrom?.trim() ?? '';
  const dateTo = params.dateTo?.trim() ?? '';

  return (await getAllBatches()).filter((batch) => {
    if (trek && trek !== 'all') {
      if (batch.trekSlug.toLowerCase() !== trek && !batch.trekName.toLowerCase().includes(trek)) {
        return false;
      }
    }
    if (month && month !== 'all') {
      if (batch.month.toLowerCase() !== month) return false;
    }
    if (location && location !== 'all') {
      if (batch.regionSlug.toLowerCase() !== location && batch.region.toLowerCase() !== location) {
        return false;
      }
    }
    if (status && status !== 'all') {
      if (batch.status.toLowerCase() !== status) return false;
    }
    if (dateFrom && batch.departureDateIso < dateFrom) return false;
    if (dateTo && batch.departureDateIso > dateTo) return false;
    return true;
  });
}

export function decrementBatchSeats(batchId: string, seatsBooked: number): TrekBatch | null {
  const store = getBatchStore();
  const batch = store.find((b) => b.batchId === batchId);
  if (!batch) return null;

  batch.availableSeats = Math.max(0, batch.availableSeats - seatsBooked);
  if (batch.availableSeats === 0) {
    batch.status = 'Full';
  } else if (batch.availableSeats <= 5) {
    batch.status = 'Filling Fast';
  } else {
    batch.status = 'Open';
  }
  return batch;
}
