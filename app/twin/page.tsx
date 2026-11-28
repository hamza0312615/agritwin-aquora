"use client";

import { useState } from "react";
import { DemoBadge, LiveBadge } from "@/components/ui/Badge";
import { fetchClimatology, type ClimatologyResult } from "@/lib/nasa-power";
import { findTwin, type TwinMatch } from "@/lib/twin-matcher";
import { MetricBar } from "@/components/twin/MetricBar";
import { RegionCard } from "@/components/twin/RegionCard";

interface Preset {
  /** TWIN_REGIONS id when the preset is one of the candidate regions. */
  regionId: string | null;
  label: string;
  lat: number;
  lon: number;
}

const PRESETS: Preset[] = [
  { regionId: "faisalabad", label: "Faisalabad", lat: 31.45, lon: 73.13 },
  { regionId: null, label: "Multan", lat: 30.16, lon: 71.52 },
  { regionId: null, label: "Lahore", lat: 31.55, lon: 74.34 },
  { regionId: null, label: "Bahawalpur", lat: 29.39, lon: 71.68 },
];

/**
 * Demo fallback climatology — representative hot semi-arid values, used ONLY
 * when the NASA POWER API is unreachable. Always shown with DemoBadge.
 */
const DEMO_MONTHLY_TEMP_C = [
  12.9, 16.1, 21.9, 28.2, 33.1, 35.4, 33.9, 32.9, 31.2, 26.4, 19.6, 14.4,
];
const DEMO_MONTHLY_PRECIP_MM = [18, 28, 32, 22, 16, 30, 85, 95, 45, 12, 8, 15];

function makeClimatology(
  monthlyTempC: number[],
  monthlyPrecipMm: number[],
): ClimatologyResult {
  const annualTempC =
    monthlyTempC.reduce((sum, v) => sum + v, 0) / monthlyTempC.length;
  const annualPrecipMm = monthlyPrecipMm.reduce((sum, v) => sum + v, 0);
  return { monthlyTempC, monthlyPrecipMm, annualTempC, annualPrecipMm };
}

const DEMO_CLIMATOLOGY = makeClimatology(
  DEMO_MONTHLY_TEMP_C,
  DEMO_MONTHLY_PRECIP_MM,
);

interface Result {
  match: TwinMatch;
  climatology: ClimatologyResult;
  amplitudeC: number;
  lat: number;
  lon: number;
  label: string;
  live: boolean;
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const fmt1 = (v: number) => v.toFixed(1);
const fmt0 = (v: number) => Math.round(v).toString();

export default function TwinPage() {
  const [preset, setPreset] = useState<Preset>(PRESETS[0]);
  const [latInput, setLatInput] = useState("31.45");
  const [lonInput, setLonInput] = useState("73.13");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const selectPreset = (p: Preset) => {
    setPreset(p);
    setLatInput(String(p.lat));
    setLonInput(String(p.lon));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const lat = Number(latInput);
    const lon = Number(lonInput);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      setError("Please enter numeric latitude and longitude values.");
      return;
    }
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setError(
        "Coordinates out of range: latitude must be −90…90 and longitude −180…180.",
      );
      return;
    }

    setStatus("loading");
    setError(null);
    setResult(null);

    try {
      const climatology = await fetchClimatology(lat, lon);
      setResult(buildResult(climatology, lat, lon, true));
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unknown error occurred.";
      // No silent fakes: surface the failure plainly and fall back to
      // clearly-badged demo climatology.
      setError(
        `NASA POWER request failed: ${message} Showing demo climatology instead — treat the results below as illustrative.`,
      );
      setResult(buildResult(DEMO_CLIMATOLOGY, lat, lon, false));
    } finally {
      setStatus("done");
    }
  };

  const buildResult = (
    climatology: ClimatologyResult,
    lat: number,
    lon: number,
    live: boolean,
  ): Result => {
    const amplitudeC =
      Math.max(...climatology.monthlyTempC) -
      Math.min(...climatology.monthlyTempC);
    const matchesPreset =
      Math.abs(preset.lat - lat) < 0.005 && Math.abs(preset.lon - lon) < 0.005;
    // A preset that is itself a candidate region is excluded from matching
    // (findTwin takes the region id); otherwise we match on observed values.
    const input = matchesPreset && preset.regionId ? preset.regionId : {
      annualTempC: climatology.annualTempC,
      annualPrecipMm: climatology.annualPrecipMm,
      tempAmplitudeC: amplitudeC,
    };
    const match = findTwin(input);
    return {
      match,
      climatology,
      amplitudeC,
      lat,
      lon,
      label: matchesPreset ? preset.label : "Custom",
      live,
    };
  };

  return (
    <main className="space-backdrop min-h-screen bg-night">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-emerald-400 uppercase">
            AgriTwin · Climate-Twin Matcher
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-50 sm:text-4xl">
            Find your farm&apos;s climate twin
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            We pull your location&apos;s live climatology from the NASA POWER
            API, project it into a near-future scenario, and match it against
            the present climate of twelve real farming regions — then adapt the
            twin&apos;s rotation playbook for you.
          </p>
        </header>

        {/* Location picker */}
        <section
          aria-label="Choose a location"
          className="mt-8 rounded-2xl border border-slate-800 bg-night-soft p-5 sm:p-6"
        >
          <h2 className="text-sm font-semibold tracking-wide text-slate-300 uppercase">
            1 · Pick your location
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => selectPreset(p)}
                aria-pressed={preset.label === p.label}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  preset.label === p.label
                    ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300"
                    : "border-slate-700 bg-night text-slate-300 hover:border-slate-500"
                }`}
              >
                {p.label}
                <span className="block text-xs font-normal text-slate-500">
                  {p.lat.toFixed(2)}°, {p.lon.toFixed(2)}°
                </span>
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="lat"
                className="mb-1 block text-xs font-medium text-slate-400"
              >
                Latitude
              </label>
              <input
                id="lat"
                inputMode="decimal"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                placeholder="31.45"
                className="w-full rounded-xl border border-slate-700 bg-night px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <label
                htmlFor="lon"
                className="mb-1 block text-xs font-medium text-slate-400"
              >
                Longitude
              </label>
              <input
                id="lon"
                inputMode="decimal"
                value={lonInput}
                onChange={(e) => setLonInput(e.target.value)}
                placeholder="73.13"
                className="w-full rounded-xl border border-slate-700 bg-night px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={status === "loading"}
              className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-night transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === "loading" ? "Fetching climatology…" : "Find my twin"}
            </button>
          </form>
        </section>

        {status === "loading" && (
          <div
            role="status"
            className="mt-8 rounded-2xl border border-slate-800 bg-night-soft p-6 text-sm text-slate-400"
          >
            <span className="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-slate-600 border-t-emerald-400 align-middle" />
            Contacting the NASA POWER API for your location&apos;s
            climatology…
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm leading-relaxed text-amber-200"
          >
            {error}
          </div>
        )}

        {result && status === "done" && (
          <div className="mt-8 space-y-6">
            {/* Climate today */}
            <section
              aria-label="Your climate today"
              className="rounded-2xl border border-slate-800 bg-night-soft p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold text-slate-50">
                  Your climate today
                </h2>
                {result.live ? <LiveBadge /> : <DemoBadge />}
                <span className="text-xs text-slate-500">
                  {result.label} · {result.lat.toFixed(2)}°,{" "}
                  {result.lon.toFixed(2)}°
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-800 bg-night p-3">
                  <dt className="text-xs text-slate-500">Annual mean</dt>
                  <dd className="mt-1 text-xl font-bold text-emerald-300">
                    {fmt1(result.climatology.annualTempC)}°C
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-800 bg-night p-3">
                  <dt className="text-xs text-slate-500">Annual rain</dt>
                  <dd className="mt-1 text-xl font-bold text-emerald-300">
                    {fmt0(result.climatology.annualPrecipMm)} mm
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-800 bg-night p-3">
                  <dt className="text-xs text-slate-500">Season swing</dt>
                  <dd className="mt-1 text-xl font-bold text-emerald-300">
                    {fmt1(result.amplitudeC)}°C
                  </dd>
                </div>
              </dl>
              {/* Monthly temperature strip */}
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium tracking-wide text-slate-400 uppercase">
                  Monthly temperature
                </p>
                <div className="flex h-20 items-end gap-1">
                  {result.climatology.monthlyTempC.map((temp, i) => {
                    const min = Math.min(
                      ...result.climatology.monthlyTempC,
                    );
                    const max = Math.max(
                      ...result.climatology.monthlyTempC,
                    );
                    const height =
                      max === min ? 100 : 12 + ((temp - min) / (max - min)) * 88;
                    return (
                      <div
                        key={MONTH_SHORT[i]}
                        title={`${MONTH_SHORT[i]}: ${fmt1(temp)}°C`}
                        className="flex flex-1 flex-col items-center justify-end gap-1"
                      >
                        <div
                          className="w-full rounded-sm bg-emerald-400/80"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-[10px] text-slate-500">
                          {MONTH_SHORT[i][0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Projected future */}
            <section
              aria-label="Your projected future climate"
              className="rounded-2xl border border-slate-800 bg-night-soft p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold text-slate-50">
                  Your projected future
                </h2>
                {result.live ? <LiveBadge /> : <DemoBadge />}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Simplified near-future projection for demo purposes:{" "}
                <span className="text-slate-300">+1.2 °C warming</span> and{" "}
                <span className="text-slate-300">−5 % precipitation</span>{" "}
                applied to the observed climatology.
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-800 bg-night p-3">
                  <dt className="text-xs text-slate-500">Annual mean</dt>
                  <dd className="mt-1 text-xl font-bold text-amber-300">
                    {fmt1(result.match.projected.annualTempC)}°C
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-800 bg-night p-3">
                  <dt className="text-xs text-slate-500">Annual rain</dt>
                  <dd className="mt-1 text-xl font-bold text-amber-300">
                    {fmt0(result.match.projected.annualPrecipMm)} mm
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-800 bg-night p-3">
                  <dt className="text-xs text-slate-500">Season swing</dt>
                  <dd className="mt-1 text-xl font-bold text-amber-300">
                    {fmt1(result.match.projected.tempAmplitudeC)}°C
                  </dd>
                </div>
              </dl>
            </section>

            {/* Twin region */}
            <RegionCard
              name={result.match.region.name}
              country={result.match.region.country}
              description={result.match.region.description}
              badges={<DemoBadge />}
            >
              <div>
                <p className="mb-3 text-xs font-medium tracking-wide text-slate-400 uppercase">
                  Why this twin — your projected future vs their present
                </p>
                <div className="space-y-4">
                  <MetricBar
                    label="Annual temperature"
                    you={result.match.projected.annualTempC}
                    twin={result.match.regionClimate.annualTempC}
                    unit="°C"
                    format={(v) => `${fmt1(v)}°C`}
                  />
                  <MetricBar
                    label="Annual rainfall"
                    you={result.match.projected.annualPrecipMm}
                    twin={result.match.regionClimate.annualPrecipMm}
                    unit=" mm"
                    format={(v) => `${fmt0(v)} mm`}
                  />
                  <MetricBar
                    label="Seasonal swing"
                    you={result.match.projected.tempAmplitudeC}
                    twin={result.match.regionClimate.tempAmplitudeC}
                    unit="°C"
                    format={(v) => `${fmt1(v)}°C`}
                  />
                </div>
                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  Gaps: temperature {fmt1(result.match.breakdown.tempGap)}°C ·
                  rainfall {fmt1(result.match.breakdown.precipGap)}% · seasonal
                  swing {fmt1(result.match.breakdown.seasonalityGap)}°C.
                  Matching score {result.match.distance.toFixed(2)} (lower is
                  closer). Twin-region climatology values are representative,
                  not live observations.
                </p>
              </div>
            </RegionCard>

            {/* Rotation recommendations */}
            <section aria-label="Recommended rotations">
              <h2 className="text-lg font-bold text-slate-50">
                Rotations to borrow from your twin
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Adapted from {result.match.region.name}&apos;s playbook for
                your projected climate.
              </p>
              <p className="mt-3">
                <a
                  href="/compare"
                  className="text-sm font-medium text-amber-300 underline"
                >
                  Compare rotations side by side, including your current
                  one →
                </a>
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {result.match.region.rotations.map((rotation) => (
                  <article
                    key={rotation.name}
                    className="rounded-2xl border border-slate-800 bg-night-soft p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-50">
                        {rotation.name}
                      </h3>
                      <DemoBadge />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {rotation.crops.map((crop) => (
                        <span
                          key={crop}
                          className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300"
                        >
                          {crop}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      {rotation.why}
                    </p>
                    <p className="mt-3 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-500">
                      Illustrative adaptation advice — validate with local
                      agronomists and current seasonal forecasts before planting.
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
