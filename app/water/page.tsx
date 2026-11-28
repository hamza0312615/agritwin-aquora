"use client";

import { useEffect, useState } from "react";
import { DemoBadge, LiveBadge } from "@/components/ui/Badge";
import {
  DEFAULT_LOCATION,
  fetchRainForecast,
  fetchRecentRainfall,
  getFieldState,
  irrigationAdvice,
  type DailyForecastRain,
  type DailyRainfall,
  type FieldState,
} from "@/lib/water";

function ndwiLabel(ndwi: number): string {
  if (ndwi >= 0.3) return "Well watered";
  if (ndwi >= 0.1) return "Moderate";
  return "Dry";
}

function moistureLabel(pct: number): string {
  if (pct >= 28) return "Good";
  if (pct >= 18) return "Adequate";
  return "Low";
}

export default function WaterPage() {
  const [rainfall, setRainfall] = useState<DailyRainfall[] | null>(null);
  const [forecast, setForecast] = useState<DailyForecastRain[] | null>(null);
  const [fields, setFields] = useState<FieldState[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchRecentRainfall(DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lon, 14)
      .then((data) => {
        if (!cancelled) setRainfall(data);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(
            err instanceof Error
              ? err.message
              : "Could not load live rainfall data.",
          );
      });

    fetchRainForecast(DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lon, 7)
      .then((data) => {
        if (!cancelled) setForecast(data);
      })
      .catch(() => {
        // Forecast is a nice-to-have; the advice banner falls back
        // to the observed-rainfall proxy below.
      });

    getFieldState().then((data) => {
      if (!cancelled) setFields(data);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const total14d = rainfall
    ? rainfall.reduce((sum, d) => sum + d.precipMm, 0)
    : null;
  // Real 7-day rainfall outlook from the Open-Meteo forecast model.
  // Falls back to observed rain over the last 7 days if the forecast
  // feed is unreachable (clearly labelled in the UI).
  const forecastRain =
    forecast != null
      ? forecast.reduce((sum, d) => sum + d.precipMm, 0)
      : null;
  const observedProxyRain =
    rainfall != null
      ? rainfall.slice(-7).reduce((sum, d) => sum + d.precipMm, 0)
      : null;
  const nextRain = forecastRain ?? observedProxyRain;
  const avgMoisture =
    fields != null
      ? fields.reduce((sum, f) => sum + f.soilMoisturePct, 0) / fields.length
      : null;

  return (
    <main className="space-backdrop min-h-screen bg-night">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-sm text-slate-400">
          {DEFAULT_LOCATION.name} · {DEFAULT_LOCATION.lat.toFixed(4)}° N,{" "}
          {DEFAULT_LOCATION.lon.toFixed(4)}° E
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Water <span className="text-emerald-400">Dashboard</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Field water balance from satellite indices and live NASA rainfall
          observations.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"
          >
            <p className="font-semibold">Live rainfall unavailable</p>
            <p className="mt-1">
              {error} Demo field panels below are unaffected.
            </p>
          </div>
        )}

        {/* Irrigation advice banner */}
        <section
          aria-label="Irrigation advice"
          className="mt-6 rounded-2xl border border-emerald-400/25 bg-emerald-400/5 p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-white">
              Irrigation advice
            </h2>
            {nextRain != null ? (
              <LiveBadge />
            ) : (
              <span className="text-xs text-slate-500">
                Waiting for live rainfall…
              </span>
            )}
          </div>
          <p className="mt-2 text-base text-slate-100">
            {nextRain != null && avgMoisture != null
              ? irrigationAdvice(nextRain, avgMoisture)
              : "Loading satellite and rainfall inputs…"}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {forecast != null
              ? "7-day outlook: Open-Meteo forecast model. Observed rainfall: NASA POWER."
              : "7-day outlook: forecast feed unreachable, using observed NASA POWER rainfall from the last 7 days as a proxy."}
          </p>
        </section>

        {/* Field water balance */}
        <section aria-label="Field water balance" className="mt-8">
          <h2 className="text-xl font-semibold text-white">
            Field water balance
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {(fields ?? []).map((field) => (
              <article
                key={field.fieldId}
                className="rounded-2xl border border-slate-800 bg-night-soft p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white">
                      {field.fieldName}
                    </h3>
                    <p className="text-sm text-slate-400">{field.crop}</p>
                  </div>
                  {field.demo ? <DemoBadge /> : <LiveBadge />}
                </div>

                {/* Water index bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Water index</span>
                    <span className="font-medium text-slate-200">
                      {field.ndwi.toFixed(2)} · {ndwiLabel(field.ndwi)}
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800"
                    role="img"
                    aria-label={`NDWI ${field.ndwi.toFixed(2)}`}
                  >
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{
                        width: `${Math.round(((field.ndwi + 1) / 2) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Soil moisture */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Soil moisture</span>
                    <span className="font-medium text-slate-200">
                      {Math.round(field.soilMoisturePct)}% ·{" "}
                      {moistureLabel(field.soilMoisturePct)}
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800"
                    role="img"
                    aria-label={`Soil moisture ${Math.round(field.soilMoisturePct)} percent`}
                  >
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${field.soilMoisturePct}%` }}
                    />
                  </div>
                </div>

                {/* 14-day rainfall (live) */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-300">
                      14-day rainfall
                    </span>
                    {total14d != null ? (
                      <LiveBadge />
                    ) : (
                      <span className="text-xs text-slate-500">loading…</span>
                    )}
                  </div>
                  <span className="text-lg font-semibold text-white">
                    {total14d != null ? `${total14d.toFixed(1)} mm` : "—"}
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  {field.demo ? (
                    <>
                      Demo values — connect AQUORA via{" "}
                      <code className="text-slate-400">
                        lib/aquora-adapter.ts
                      </code>{" "}
                      for live satellite data.
                    </>
                  ) : (
                    <>
                      Live data — Open-Meteo (ECMWF IFS land-surface analysis).
                      Water index estimated from real soil moisture, not a
                      direct satellite NDWI observation.
                    </>
                  )}
                </p>
              </article>
            ))}
            {fields == null && (
              <p className="text-sm text-slate-400">Loading field state…</p>
            )}
          </div>
        </section>

        {/* How live data connects */}
        <section
          aria-label="How live data connects"
          className="mt-8 rounded-2xl border border-slate-800 bg-night-soft p-5"
        >
          <h2 className="text-lg font-semibold text-white">
            How live data connects
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Field soil moisture is live via the{" "}
            <code className="text-slate-300">AquoraAdapter</code> interface in{" "}
            <code className="text-slate-300">lib/aquora-adapter.ts</code>,
            served by{" "}
            <code className="text-slate-300">lib/live-water-adapter.ts</code>{" "}
            from the free Open-Meteo API (ECMWF IFS land-surface analysis —
            the water index is estimated from real soil moisture, not a
            direct satellite NDWI observation). Implementing
            the interface against the real AQUORA satellite pipeline and
            swapping the export in{" "}
            <code className="text-slate-300">lib/water.ts</code> upgrades the
            panels to true satellite data. Observed rainfall is live via the
            NASA POWER daily API, and the 7-day outlook comes from the
            Open-Meteo forecast model.
          </p>
        </section>
      </div>
    </main>
  );
}
