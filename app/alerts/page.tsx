"use client";

import { useEffect, useState } from "react";
import { DemoBadge, LiveBadge } from "@/components/ui/Badge";
import {
  buildAlerts,
  fetchDailyWeather,
  getDemoStormEvents,
  type Alert,
} from "@/lib/alerts";
import {
  DEMO_FIELDS,
  getDemoSoilHistory,
  soilHealthScore,
} from "@/lib/soil";
import { DEFAULT_LOCATION } from "@/lib/water";

const SEVERITY_STYLES: Record<Alert["severity"], string> = {
  severe: "border-rose-400/30 bg-rose-400/5 text-rose-300",
  watch: "border-amber-400/30 bg-amber-400/5 text-amber-300",
  info: "border-sky-400/30 bg-sky-400/5 text-sky-300",
};

function severityLabel(s: Alert["severity"]): string {
  return s === "severe" ? "Severe" : s === "watch" ? "Watch" : "Info";
}

/** Inline-SVG sparkline of 12 monthly NDVI readings (0..1). */
function NdviSparkline({ values }: { values: number[] }) {
  const w = 120;
  const h = 32;
  const points = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - v * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-8 w-full"
      role="img"
      aria-label="12-month NDVI trend"
      preserveAspectRatio="none"
    >
      <polyline
        points={points}
        fill="none"
        stroke="#34d399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const TREND_META = {
  improving: { label: "Improving", arrow: "↑", className: "text-emerald-300" },
  stable: { label: "Stable", arrow: "→", className: "text-sky-300" },
  declining: { label: "Declining", arrow: "↓", className: "text-amber-300" },
} as const;

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchDailyWeather(DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lon, 30)
      .then((daily) => {
        if (!cancelled) {
          setAlerts([...buildAlerts(daily), ...getDemoStormEvents()]);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load live weather data.",
          );
          setAlerts(getDemoStormEvents());
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const soilCards = DEMO_FIELDS.map((field) => {
    const history = getDemoSoilHistory(field.fieldId);
    const result = soilHealthScore(history);
    return {
      field,
      history,
      result,
      trend: TREND_META[result.trend],
    };
  });

  return (
    <main className="space-backdrop min-h-screen bg-night">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-sm text-slate-400">
          {DEFAULT_LOCATION.name} · {DEFAULT_LOCATION.lat.toFixed(4)}° N,{" "}
          {DEFAULT_LOCATION.lon.toFixed(4)}° E
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Storm &amp; Rain <span className="text-emerald-400">Alerts</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Derived from the last 30 days of NASA POWER observations, plus
          illustrative demo events.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"
          >
            <p className="font-semibold">Live alerts unavailable</p>
            <p className="mt-1">
              {error} Showing illustrative demo events only.
            </p>
          </div>
        )}

        {/* Alerts feed */}
        <section aria-label="Alerts feed" className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-white">Alerts feed</h2>
            {alerts != null && <LiveBadge />}
          </div>
          <ul className="mt-4 space-y-3">
            {(alerts ?? []).map((alert) => (
              <li
                key={alert.id}
                className={`rounded-2xl border p-4 ${SEVERITY_STYLES[alert.severity]}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      {severityLabel(alert.severity)}
                    </span>
                    {alert.demo ? <DemoBadge /> : <LiveBadge />}
                  </div>
                  <time dateTime={alert.date} className="text-xs text-slate-400">
                    {alert.date}
                  </time>
                </div>
                <h3 className="mt-1 font-semibold text-white">{alert.title}</h3>
                <p className="mt-1 text-sm text-slate-300">{alert.detail}</p>
              </li>
            ))}
          </ul>
          {alerts == null && (
            <p className="mt-4 text-sm text-slate-400">Loading alerts…</p>
          )}
          {alerts != null && alerts.length === 0 && (
            <div className="mt-4 rounded-2xl border border-slate-800 bg-night-soft p-5 text-sm text-slate-300">
              No severe weather in the last 30 days. Conditions look calm.
            </div>
          )}
        </section>

        {/* Soil health */}
        <section aria-label="Soil health" className="mt-10">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-white">Soil health</h2>
            <DemoBadge />
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Illustrative scoring model — demo values only.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {soilCards.map(({ field, history, result, trend }) => (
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
                  <DemoBadge />
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-bold text-white">
                      {result.score}
                      <span className="text-sm font-normal text-slate-400">
                        /100
                      </span>
                    </p>
                    <p className={`text-sm font-medium ${trend.className}`}>
                      {trend.arrow} {trend.label}
                    </p>
                  </div>
                  <div
                    className="h-3 w-28 overflow-hidden rounded-full bg-slate-800"
                    role="img"
                    aria-label={`Soil health score ${result.score} out of 100`}
                  >
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${result.score}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <p className="mb-1 text-xs text-slate-400">
                    12-month NDVI trend
                  </p>
                  <NdviSparkline values={history.map((h) => h.ndvi)} />
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-center">
                  {(
                    [
                      ["Vigour", result.components.vigour],
                      ["Moisture", result.components.moisture],
                      ["Stability", result.components.stability],
                    ] as const
                  ).map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-slate-500">{label}</dt>
                      <dd className="text-sm font-semibold text-slate-200">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-3 text-xs text-slate-500">
                  Illustrative scoring model — see the formula in{" "}
                  <code className="text-slate-400">lib/soil.ts</code>.
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
