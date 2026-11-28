/**
 * Typed client for the free NASA POWER API (no API key required).
 *
 * Docs: https://power.larc.nasa.gov/docs/
 *
 * - `fetchClimatology` pulls long-term monthly climatology (parameters T2M
 *   mean temperature °C, PRECTOTCORR corrected precipitation mm/day) for a
 *   point and aggregates to monthly/annual totals.
 * - `fetchDaily` pulls a daily time series (default T2M, PRECTOTCORR, WS2M)
 *   for reuse by other features.
 *
 * Errors from the network or the API surface as descriptive `Error`s —
 * callers decide whether to show the error or fall back to labelled demo
 * data. This module never invents data.
 */

const BASE = "https://power.larc.nasa.gov/api";

export interface ClimatologyResult {
  monthlyTempC: number[]; // 12 entries, Jan–Dec mean 2m air temperature (°C)
  monthlyPrecipMm: number[]; // 12 entries, Jan–Dec total precipitation (mm)
  annualTempC: number; // mean annual temperature (°C)
  annualPrecipMm: number; // total annual precipitation (mm)
}

export interface DailySeriesResult {
  dates: string[]; // YYYYMMDD
  tempC: (number | null)[]; // daily mean 2m temperature (°C)
  precipMm: (number | null)[]; // daily total precipitation (mm)
  windMs: (number | null)[]; // daily mean 2m wind speed (m/s)
}

const MONTH_KEYS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Shape of the parameter block in a climatology response. */
interface ClimatologyApiResponse {
  properties: {
    parameter: Record<string, Record<string, number>>;
  };
}

/** Shape of a daily time-series response. */
interface DailyApiResponse {
  properties: {
    parameter: Record<string, Record<string, number>>;
  };
}

function assertFinite(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`NASA POWER returned a non-numeric value for ${label}.`);
  }
  return value;
}

export async function fetchClimatology(
  lat: number,
  lon: number,
): Promise<ClimatologyResult> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error("Latitude and longitude must be finite numbers.");
  }

  const url = `${BASE}/temporal/climatology/point?parameters=T2M,PRECTOTCORR&community=AG&longitude=${lon}&latitude=${lat}&format=JSON`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch (cause) {
    throw new Error(
      `Could not reach the NASA POWER API: ${cause instanceof Error ? cause.message : String(cause)}`,
    );
  }

  if (!response.ok) {
    throw new Error(
      `NASA POWER API request failed with status ${response.status} ${response.statusText}.`,
    );
  }

  const data = (await response.json()) as ClimatologyApiResponse;
  const parameter = data?.properties?.parameter;
  if (!parameter?.T2M || !parameter?.PRECTOTCORR) {
    throw new Error(
      "NASA POWER API returned an unexpected response shape (missing T2M or PRECTOTCORR).",
    );
  }

  // PRECTOTCORR is mm/day, so multiply by days-in-month for monthly totals.
  const monthlyTempC = MONTH_KEYS.map((key, i) =>
    assertFinite(parameter.T2M[key], `T2M ${key} (month ${i + 1})`),
  );
  const monthlyPrecipMm = MONTH_KEYS.map((key, i) => {
    const mmPerDay = assertFinite(
      parameter.PRECTOTCORR[key],
      `PRECTOTCORR ${key} (month ${i + 1})`,
    );
    return mmPerDay * MONTH_DAYS[i];
  });

  const annualTempC =
    monthlyTempC.reduce((sum, v) => sum + v, 0) / monthlyTempC.length;
  const annualPrecipMm = monthlyPrecipMm.reduce((sum, v) => sum + v, 0);

  return { monthlyTempC, monthlyPrecipMm, annualTempC, annualPrecipMm };
}

export async function fetchDaily(
  lat: number,
  lon: number,
  startYYYYMMDD: string,
  endYYYYMMDD: string,
  params = "T2M,PRECTOTCORR,WS2M",
): Promise<DailySeriesResult> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error("Latitude and longitude must be finite numbers.");
  }
  if (!/^\d{8}$/.test(startYYYYMMDD) || !/^\d{8}$/.test(endYYYYMMDD)) {
    throw new Error("Dates must be in YYYYMMDD format.");
  }

  const url = `${BASE}/temporal/daily/point?parameters=${params}&community=AG&longitude=${lon}&latitude=${lat}&start=${startYYYYMMDD}&end=${endYYYYMMDD}&format=JSON`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch (cause) {
    throw new Error(
      `Could not reach the NASA POWER API: ${cause instanceof Error ? cause.message : String(cause)}`,
    );
  }

  if (!response.ok) {
    throw new Error(
      `NASA POWER API request failed with status ${response.status} ${response.statusText}.`,
    );
  }

  const data = (await response.json()) as DailyApiResponse;
  const parameter = data?.properties?.parameter;
  if (!parameter) {
    throw new Error(
      "NASA POWER API returned an unexpected response shape (missing parameter block).",
    );
  }

  const requested = params.split(",").map((p) => p.trim());
  const t2m = parameter.T2M ?? {};
  const prec = parameter.PRECTOTCORR ?? {};
  const ws2m = parameter.WS2M ?? {};

  const dateKeys = Object.keys(t2m)
    .filter((key) => /^\d{8}$/.test(key))
    .sort();
  if (requested.includes("T2M") && dateKeys.length === 0) {
    throw new Error(
      "NASA POWER API returned no daily T2M records for the requested range.",
    );
  }

  // NASA POWER marks missing values as -999; treat them as null, never invent.
  const clean = (record: Record<string, number>, key: string) => {
    const value = record[key];
    return typeof value === "number" && value > -900 ? value : null;
  };

  return {
    dates: dateKeys,
    tempC: dateKeys.map((key) => clean(t2m, key)),
    precipMm: dateKeys.map((key) => clean(prec, key)),
    windMs: dateKeys.map((key) => clean(ws2m, key)),
  };
}
