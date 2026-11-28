/**
 * Storm / rain alert rules — self-contained. No imports from other libs.
 *
 * `buildAlerts()` derives alerts from NASA POWER daily observations (live →
 * badge with <LiveBadge />). `getDemoStormEvents()` returns illustrative
 * examples (demo → badge with <DemoBadge />).
 */

export type AlertSeverity = "severe" | "watch" | "info";

export interface DailyWeather {
  date: string; // YYYY-MM-DD
  tmaxC: number;
  precipMm: number;
  windMs: number;
}

export interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  detail: string;
  date: string; // YYYY-MM-DD the condition was observed (or issued, for demo)
  demo: boolean;
}

const HEAVY_RAIN_MM = 50;
const HEATWAVE_C = 42;
const HIGH_WIND_MS = 12;

function severityRank(s: AlertSeverity): number {
  return s === "severe" ? 0 : s === "watch" ? 1 : 2;
}

const POWER_MISSING = -999;

/** Format a Date as YYYYMMDD in Asia/Karachi. */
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
 * Fetch the last `days` days of daily max temperature, precipitation and
 * wind speed from NASA POWER for the given location. Real, observed data →
 * badge derived alerts with <LiveBadge />.
 */
export async function fetchDailyWeather(
  lat: number,
  lon: number,
  days = 30,
): Promise<DailyWeather[]> {
  const end = new Date();
  const start = new Date(end.getTime() - (days - 1) * 86_400_000);
  const url =
    "https://power.larc.nasa.gov/api/temporal/daily/point" +
    `?parameters=PRECTOTCORR,T2M_MAX,WS2M&community=AG` +
    `&start=${yyyymmddKarachi(start)}&end=${yyyymmddKarachi(end)}` +
    `&latitude=${lat}&longitude=${lon}&format=JSON`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`NASA POWER request failed (HTTP ${res.status})`);
  }
  const json: {
    properties?: {
      parameter?: {
        PRECTOTCORR?: Record<string, number>;
        T2M_MAX?: Record<string, number>;
        WS2M?: Record<string, number>;
      };
    };
  } = await res.json();
  const params = json.properties?.parameter;
  const rain = params?.PRECTOTCORR;
  const tmax = params?.T2M_MAX;
  const wind = params?.WS2M;
  if (!rain || !tmax || !wind) {
    throw new Error("NASA POWER response did not include weather data");
  }

  const clean = (v: number): number => (v <= POWER_MISSING / 2 ? 0 : v);
  return Object.keys(rain)
    .map((rawDate) => ({
      date: `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`,
      precipMm: Math.max(0, clean(rain[rawDate] ?? 0)),
      tmaxC: clean(tmax[rawDate] ?? 0),
      windMs: Math.max(0, clean(wind[rawDate] ?? 0)),
    }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

/**
 * Build alerts from daily NASA POWER observations.
 *
 * Rules:
 *  - precipMm ≥ 50  → "Heavy rainfall", severe
 *  - tmaxC ≥ 42     → "Heatwave", severe
 *  - windMs ≥ 12    → "High winds", watch
 */
export function buildAlerts(daily: DailyWeather[]): Alert[] {
  const alerts: Alert[] = [];

  for (const day of daily) {
    if (day.precipMm >= HEAVY_RAIN_MM) {
      alerts.push({
        id: `rain-${day.date}`,
        severity: "severe",
        title: "Heavy rainfall",
        detail: `${day.precipMm.toFixed(1)} mm recorded — risk of waterlogging and field runoff.`,
        date: day.date,
        demo: false,
      });
    }
    if (day.tmaxC >= HEATWAVE_C) {
      alerts.push({
        id: `heat-${day.date}`,
        severity: "severe",
        title: "Heatwave",
        detail: `Maximum temperature ${day.tmaxC.toFixed(1)}°C — high heat stress for standing crops.`,
        date: day.date,
        demo: false,
      });
    }
    if (day.windMs >= HIGH_WIND_MS) {
      alerts.push({
        id: `wind-${day.date}`,
        severity: "watch",
        title: "High winds",
        detail: `Wind speed ${day.windMs.toFixed(1)} m/s — secure equipment; young crops at lodging risk.`,
        date: day.date,
        demo: false,
      });
    }
  }

  alerts.sort(
    (a, b) =>
      severityRank(a.severity) - severityRank(b.severity) ||
      (a.date < b.date ? -1 : a.date > b.date ? 1 : 0),
  );
  return alerts;
}

/**
 * Two illustrative storm events for UI demonstration. Clearly flagged
 * demo — never badge as live.
 */
export function getDemoStormEvents(): Alert[] {
  return [
    {
      id: "demo-storm-1",
      severity: "severe",
      title: "Severe thunderstorm (illustrative)",
      detail:
        "Example event: 68 mm of rain with 16 m/s gusts in a single evening. Shows how a severe storm appears in this feed.",
      date: "2026-09-28",
      demo: true,
    },
    {
      id: "demo-storm-2",
      severity: "watch",
      title: "Flash-flood watch (illustrative)",
      detail:
        "Example event: upstream canal release during heavy rain. Shows how a flood watch appears in this feed.",
      date: "2026-09-14",
      demo: true,
    },
  ];
}
