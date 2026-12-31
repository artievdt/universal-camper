import { NextRequest, NextResponse } from 'next/server';
import { filterBatches } from '@/lib/repositories/batch.repository';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const batches = await filterBatches({
    trek: searchParams.get('trek') ?? undefined,
    month: searchParams.get('month') ?? undefined,
    location: searchParams.get('location') ?? undefined,
    status: searchParams.get('status') ?? undefined,
    dateFrom: searchParams.get('dateFrom') ?? undefined,
    dateTo: searchParams.get('dateTo') ?? undefined,
  });

  return NextResponse.json({
    batches,
    total: batches.length,
  });
}
