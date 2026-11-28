/**
 * Water feature helpers — self-contained. No imports from other workers' libs.
 *
 * Live data:
 * - 14-day observed rainfall: NASA POWER daily point API (Community: AG).
 * - 7-day rainfall outlook: Open-Meteo forecast API (free, keyless).
 * - Field soil moisture: Open-Meteo hourly soil moisture (ECMWF IFS
 *   land-surface analysis) via lib/live-water-adapter.ts, with honest
 *   fallback to the demo stub in lib/aquora-adapter.ts when the network
 *   fails.
 */

import { DemoAquoraAdapter } from "./aquora-adapter";
import { OpenMeteoWaterAdapter } from "./live-water-adapter";

/** The AQUORA adapter instance. Live public data; swap for the real
 *  satellite pipeline when it exists — see lib/aquora-adapter.ts. */
export const aquora = new OpenMeteoWaterAdapter();

/** Demo stub, kept as the honest fallback when live data is unreachable. */
const demoAquora = new DemoAquoraAdapter();

/** Default location: Faisalabad, Punjab, Pakistan. */
export const DEFAULT_LOCATION = {
  name: "Faisalabad, Punjab",
  lat: 31.4504,
  lon: 73.135,
};

const POWER_MISSING = -999;

export interface DailyRainfall {
  date: string; // YYYY-MM-DD
  precipMm: number;
}

/** Format a Date as YYYYMMDD in Asia/Karachi (en-GB date, Gregorian). */
function yyyymmddKarachi(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d); // en-CA gives YYYY-MM-DD
  return parts.replace(/-/g, "");
}

/**
 * Fetch daily precipitation from NASA POWER for the last `days` days.
 * Returns real, observed data → badge with <LiveBadge />.
 */
export async function fetchRecentRainfall(
  lat: number,
  lon: number,
  days = 14,
): Promise<DailyRainfall[]> {
  const end = new Date();
  const start = new Date(end.getTime() - (days - 1) * 86_400_000);
  const url =
    "https://power.larc.nasa.gov/api/temporal/daily/point" +
    `?parameters=PRECTOTCORR&community=AG` +
    `&start=${yyyymmddKarachi(start)}&end=${yyyymmddKarachi(end)}` +
    `&latitude=${lat}&longitude=${lon}&format=JSON`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`NASA POWER request failed (HTTP ${res.status})`);
  }
  const json: {
    properties?: { parameter?: { PRECTOTCORR?: Record<string, number> } };
  } = await res.json();
  const series = json.properties?.parameter?.PRECTOTCORR;
  if (!series) {
    throw new Error("NASA POWER response did not include PRECTOTCORR data");
  }
  return Object.entries(series)
    .map(([rawDate, mm]) => ({
      date: `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`,
      precipMm: mm <= POWER_MISSING / 2 ? 0 : Math.max(0, mm),
    }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

export interface FieldState {
  fieldId: string;
  fieldName: string;
  crop: string;
  ndwi: number;
  soilMoisturePct: number;
  /** false = live data; true = demo fallback (badge accordingly). */
  demo: boolean;
  /** Human-readable source label shown next to the badge. */
  source: string;
}

/**
 * Live-first per-field water state. Tries the live adapter; any field that
 * fails falls back to the demo stub and is flagged `demo: true` so the UI
 * never presents invented data as live.
 */
export async function getFieldState(): Promise<FieldState[]> {
  const fields = [
    { fieldId: "north-field", fieldName: "North Field", crop: "Wheat" },
    { fieldId: "east-field", fieldName: "East Field", crop: "Cotton" },
    { fieldId: "south-field", fieldName: "South Field", crop: "Sugarcane" },
  ] as const;

  const states = await Promise.all(
    fields.map(async (f): Promise<FieldState> => {
      try {
        const index = await aquora.getFieldWaterIndex(f.fieldId);
        return {
          fieldId: f.fieldId,
          fieldName: f.fieldName,
          crop: f.crop,
          ndwi: index.ndwi,
          soilMoisturePct: index.soilMoisturePct,
          demo: false,
          source: aquora.getSourceName(),
        };
      } catch {
        const index = await demoAquora.getFieldWaterIndex(f.fieldId);
        return {
          fieldId: f.fieldId,
          fieldName: f.fieldName,
          crop: f.crop,
          ndwi: index.ndwi,
          soilMoisturePct: index.soilMoisturePct,
          demo: true,
          source: demoAquora.getSourceName(),
        };
      }
    }),
  );
  return states;
}

export interface DemoFieldState {
  fieldId: string;
  fieldName: string;
  crop: string;
  ndwi: number;
  soilMoisturePct: number;
  demo: true;
}

/**
 * Demo per-field NDWI / soil-moisture values. Flagged demo: the UI shows a
 * <DemoBadge /> and a note pointing to lib/aquora-adapter.ts for live data.
 */
export async function getDemoFieldState(): Promise<DemoFieldState[]> {
  const fields = [
    { fieldId: "north-field", fieldName: "North Field", crop: "Wheat" },
    { fieldId: "east-field", fieldName: "East Field", crop: "Cotton" },
    { fieldId: "south-field", fieldName: "South Field", crop: "Sugarcane" },
  ] as const;

  const states = await Promise.all(
    fields.map(async (f) => {
      const index = await demoAquora.getFieldWaterIndex(f.fieldId);
      return {
        fieldId: f.fieldId,
        fieldName: f.fieldName,
        crop: f.crop,
        ndwi: index.ndwi,
        soilMoisturePct: index.soilMoisturePct,
        demo: true as const,
      };
    }),
  );
  return states;
}

const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

export interface DailyForecastRain {
  date: string; // YYYY-MM-DD
  precipMm: number;
}

/**
 * Real 7-day rainfall outlook from the Open-Meteo forecast API
 * (free, keyless, CORS-enabled). Replaces the old observed-rainfall proxy.
 */
export async function fetchRainForecast(
  lat: number,
  lon: number,
  days = 7,
): Promise<DailyForecastRain[]> {
  const url =
    `${FORECAST_API}?latitude=${lat}&longitude=${lon}` +
    `&daily=precipitation_sum&forecast_days=${days}&timezone=auto`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Open-Meteo forecast request failed (HTTP ${res.status})`);
  }
  const json: {
    daily?: { time?: string[]; precipitation_sum?: (number | null)[] };
  } = await res.json();
  const times = json.daily?.time ?? [];
  const sums = json.daily?.precipitation_sum ?? [];
  if (times.length === 0) {
    throw new Error("Open-Meteo forecast returned no daily data");
  }
  return times.map((t, i) => ({
    date: t,
    precipMm: Math.max(0, sums[i] ?? 0),
  }));
}

/**
 * Plain-language irrigation advice in en-GB.
 *
 * - Heavy rain expected (≥ 30 mm): skip irrigation.
 * - Light rain expected (5–30 mm): hold off, monitor.
 * - Dry (< 5 mm) + low soil moisture (< 20%): irrigate soon.
 * - Dry + adequate moisture (≥ 20%): no action, routine check.
 */
export function irrigationAdvice(
  rainfallNextDaysMm: number,
  soilMoisturePct: number,
): string {
  const rain = Math.round(rainfallNextDaysMm);
  const moisture = Math.round(soilMoisturePct);

  if (rainfallNextDaysMm >= 30) {
    return `Skip irrigation this week — ${rain} mm of rain expected.`;
  }
  if (rainfallNextDaysMm >= 5) {
    return `Hold off on irrigation — ${rain} mm of rain expected. Check soil moisture again in 3 days.`;
  }
  if (soilMoisturePct < 20) {
    return `Irrigate within 3 days — soil moisture at ${moisture}% and no rain expected.`;
  }
  return `No irrigation needed right now — soil moisture is adequate at ${moisture}%. Recheck in a few days.`;
}
