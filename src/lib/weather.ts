import type { LiveWeatherPoint, Trek } from '@/types/domain';

const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Mountain mist / fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Light snowfall',
  73: 'Moderate snowfall',
  75: 'Heavy snowfall',
  77: 'Snow grains',
  80: 'Rain showers',
  81: 'Moderate showers',
  82: 'Violent showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
};

export function decodeWmoWeatherCode(code: number): string {
  return WEATHER_CODE_LABELS[code] ?? 'Mountain conditions';
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    wind_speed_10m?: number;
    weather_code?: number;
  };
  daily?: {
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
}

export async function fetchLiveWeatherForTrek(trek: Trek): Promise<LiveWeatherPoint> {
  const { lat, lon, locationLabel } = trek.coordinates;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }

    const data = (await response.json()) as OpenMeteoResponse;
    const temp = data.current?.temperature_2m;
    const wind = data.current?.wind_speed_10m;
    const code = data.current?.weather_code ?? 0;
    const minC = data.daily?.temperature_2m_min?.[0];
    const maxC = data.daily?.temperature_2m_max?.[0];

    if (typeof temp !== 'number' || typeof wind !== 'number') {
      throw new Error('Incomplete Open-Meteo telemetry payload');
    }

    return {
      trekSlug: trek.slug,
      locationLabel,
      region: trek.region,
      lat,
      lon,
      temperatureC: Math.round(temp * 10) / 10,
      windSpeedKmh: Math.round(wind * 10) / 10,
      weatherCode: code,
      weatherLabel: decodeWmoWeatherCode(code),
      dailyMinC: typeof minC === 'number' ? Math.round(minC * 10) / 10 : Math.round(temp - 4),
      dailyMaxC: typeof maxC === 'number' ? Math.round(maxC * 10) / 10 : Math.round(temp + 4),
      fetchedAtIso: new Date().toISOString(),
      source: 'open-meteo-live',
    };
  } catch {
    return {
      trekSlug: trek.slug,
      locationLabel,
      region: trek.region,
      lat,
      lon,
      temperatureC: 0,
      windSpeedKmh: 0,
      weatherCode: -1,
      weatherLabel: 'Live weather feed temporarily unavailable',
      dailyMinC: 0,
      dailyMaxC: 0,
      fetchedAtIso: new Date().toISOString(),
      source: 'unavailable',
    };
  }
}

export async function fetchWeatherSummaryForTreks(treks: Trek[]): Promise<LiveWeatherPoint[]> {
  return Promise.all(treks.map((trek) => fetchLiveWeatherForTrek(trek)));
}
