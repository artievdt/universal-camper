import Link from 'next/link';
import { AlertTriangle, CloudSun, MapPin, Mountain, Wind } from 'lucide-react';
import { PageBanner } from '@/components/common/PageBanner';
import { buildPageMetadata } from '@/lib/seo';
import { getAllTreks } from '@/lib/services/trek.service';
import { fetchTrailUpdates } from '@/lib/services/updates.service';
import { fetchWeatherSummaryForTreks } from '@/lib/weather';

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: 'Trek Updates & Live Himalayan Weather | Universal Camper',
  description:
    'Trail condition bulletins, snow advisories, roadhead status, and real-time Open-Meteo mountain weather forecasts.',
  path: '/trek-updates',
});

export default async function TrekUpdatesPage() {
  const [updatesRes, allTreks] = await Promise.all([fetchTrailUpdates(), getAllTreks()]);
  const updates = updatesRes.items;

  const weatherTreks = allTreks
    .filter(
      (t) =>
        t.coordinates &&
        typeof t.coordinates.lat === 'number' &&
        typeof t.coordinates.lon === 'number' &&
        t.coordinates.lat !== 0 &&
        t.coordinates.lon !== 0
    )
    .slice(0, 6);
  const weatherList = weatherTreks.length > 0 ? await fetchWeatherSummaryForTreks(weatherTreks) : [];

  return (
    <>
      <PageBanner
        eyebrow="Field Advisories & Weather"
        title="Trek Updates & Live Mountain Weather"
        subtitle="Trail advisories from Universal Camper operations alongside real-time mountain conditions."
        image="/images/official/expedition-bali-pass.jpg"
        imageAlt="Snow mountain ridge pass condition monitoring"
        breadcrumbs={[
          { name: 'Home', href: '/' },
          { name: 'Trek Updates & Weather', href: '/trek-updates' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {weatherList.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <CloudSun className="h-4 w-4" />
              <span>Live Basecamp Forecasts</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-ink">
              Current Himalayan Weather
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {weatherList.map((point) => (
                <div
                  key={point.trekSlug}
                  className="rounded-xl border border-border bg-surface p-5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">{point.region}</span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {point.lat.toFixed(2)}°N, {point.lon.toFixed(2)}°E
                    </span>
                  </div>
                  <h3 className="mt-2 flex items-center gap-1.5 font-display text-base font-bold text-ink">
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
        )}

        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <Mountain className="h-4 w-4" />
            <span>Field Operations Bulletins</span>
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-ink">
            Recent Route &amp; Roadhead Notes
          </h2>

          {updates.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-border bg-surface p-12 text-center">
              <Mountain className="mx-auto h-9 w-9 text-primary/60" />
              <h3 className="mt-3 font-display text-lg font-bold text-ink">
                No Active Trail Advisories
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
                There are no urgent weather watches or route bulletins posted right now. Contact our
                operations desk before departing for the latest roadhead conditions.
              </p>
              <Link
                href="/contact"
                className="mt-6 inline-flex rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                Check With Operations
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {updates.map((upd) => (
                <article key={upd.id} className="rounded-xl border border-border bg-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      Posted {upd.postedDate}
                      {upd.region ? ` · ${upd.region}` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {upd.advisoryLevel}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-bold text-ink">
                    {upd.trekSlug ? (
                      <Link href={`/treks/${upd.trekSlug}`} className="hover:text-primary">
                        {upd.trekName}
                      </Link>
                    ) : (
                      upd.trekName
                    )}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-ink">{upd.conditionSummary}</p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">{upd.details}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
