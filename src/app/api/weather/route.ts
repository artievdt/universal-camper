import { NextRequest, NextResponse } from 'next/server';
import { getAllTreks, getTrekBySlug } from '@/lib/repositories/trek.repository';
import { fetchLiveWeatherForTrek, fetchWeatherSummaryForTreks } from '@/lib/weather';

export async function GET(request: NextRequest) {
  const trekSlug = request.nextUrl.searchParams.get('trekSlug');

  if (trekSlug) {
    const trek = await getTrekBySlug(trekSlug);
    if (!trek) {
      return NextResponse.json({ error: 'Trek not found' }, { status: 404 });
    }
    const weather = await fetchLiveWeatherForTrek(trek);
    return NextResponse.json({ weather });
  }

  const allTreks = await getAllTreks();
  const keyStations = allTreks.filter((t) =>
    [
      'kedarkantha-trek',
      'hampta-pass-trek',
      'valley-of-flowers-trek',
      'kashmir-great-lakes-trek',
      'everest-base-camp-trek',
      'sandakphu-phalut-trek',
    ].includes(t.slug)
  );

  const weather = await fetchWeatherSummaryForTreks(keyStations);
  return NextResponse.json({ weather });
}
