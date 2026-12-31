import Link from 'next/link';
import { AlertTriangle, CloudSun, MapPin, Mountain, Wind } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { getAllTrailUpdates } from '@/lib/repositories/content.repository';
import { getAllTreks } from '@/lib/repositories/trek.repository';
import { buildPageMetadata } from '@/lib/seo';
import { fetchWeatherSummaryForTreks } from '@/lib/weather';

export const metadata = buildPageMetadata({
  title: 'Trek Updates & Live Himalayan Weather',
  description:
    'Trail condition bulletins, snow depth advisories, roadhead access status, and real-time Open-Meteo mountain weather forecasts across Uttarakhand, Himachal, Kashmir, and Nepal.',
  path: '/trek-updates',
});

export default async function TrekUpdatesPage() {
  const [updates, allTreks] = await Promise.all([getAllTrailUpdates(), getAllTreks()]);

  const weatherTreks = allTreks.filter((t) =>
    [
      'kedarkantha-trek',
      'hampta-pass-trek',
      'valley-of-flowers-trek',
      'kashmir-great-lakes-trek',
      'everest-base-camp-trek',
      'sandakphu-phalut-trek',
    ].includes(t.slug)
  );
  const weatherList = await fetchWeatherSummaryForTreks(weatherTreks);

  return (
    <>
      <PageBanner
        eyebrow="Field Advisories & Open-Meteo Telemetry"
        title="Trek Updates & Live Mountain Weather"
        subtitle="Real-time meteorological conditions across major Himalayan roadheads alongside field reports posted by Universal Camper operations."
        image="/images/official/expedition-bali-pass.jpg"
        imageAlt="Snow mountain ridge pass condition monitoring"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Trek Updates & Weather', href: '/trek-updates' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <CloudSun className="h-4 w-4" />
            <span>Live Basecamp Forecasts (Open-Meteo GPS Coordinates)</span>
          </div>
          <h2 className="mt-1.5 text-2xl font-bold text-ink">Current Himalayan Weather</h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {weatherList.map((point) => (
              <div
                key={point.trekSlug}
                className="rounded-lg border border-border bg-surface p-5 shadow-xs"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-primary">{point.region}</span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {point.lat.toFixed(2)}°N, {point.lon.toFixed(2)}°E
                  </span>
                </div>
                <h3 className="mt-2 flex items-center gap-1.5 text-base font-bold text-ink">
                  <MapPin className="h-4 w-4 text-primary" />
                  <Link href={`/treks/${point.trekSlug}`} className="hover:text-primary">
                    {point.locationLabel}
                  </Link>
                </h3>

                {point.source === 'open-meteo-live' ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-canvas p-3.5 text-xs">
                    <div>
                      <span className="text-ink-muted">Current Temp</span>
                      <p className="font-display text-2xl font-bold tabular-nums text-ink">
                        {point.temperatureC}°C
                      </p>
                    </div>
                    <div>
                      <span className="text-ink-muted">Wind Speed</span>
                      <p className="mt-1 flex items-center gap-1 font-display text-lg font-bold tabular-nums text-ink">
                        <Wind className="h-4 w-4 text-primary" />
                        {point.windSpeedKmh} km/h
                      </p>
                    </div>
                    <div className="col-span-2 border-t border-border pt-2 text-ink-muted">
                      {point.weatherLabel} · Range {point.dailyMinC}°C to {point.dailyMaxC}°C
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 rounded-lg bg-canvas p-3 text-xs text-ink-muted">
                    {point.weatherLabel}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Trail Advisories */}
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <Mountain className="h-4 w-4" />
            <span>Field Operations Bulletins</span>
          </div>
          <h2 className="mt-1.5 text-2xl font-bold text-ink">Recent Route &amp; Roadhead Notes</h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {updates.map((upd) => (
              <article
                key={upd.id}
                className="rounded-lg border border-border bg-surface p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-ink-muted">
                    Posted {upd.postedDate} · {upd.region}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      upd.advisoryLevel === 'Snow Alert'
                        ? 'bg-accent/15 text-accent'
                        : upd.advisoryLevel === 'Weather Watch'
                          ? 'bg-secondary-light text-ink'
                          : 'bg-primary/10 text-primary'
                    }`}
                  >
                    <AlertTriangle className="h-3 w-3" />
                    {upd.advisoryLevel}
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg font-bold text-ink">
                  <Link href={`/treks/${upd.trekSlug}`} className="hover:text-primary">
                    {upd.trekName}
                  </Link>
                </h3>
                <p className="mt-1.5 text-sm font-medium text-ink">{upd.conditionSummary}</p>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{upd.details}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
