/**
 * Live water-data adapter — real public data flowing through the
 * `AquoraAdapter` seam defined in `lib/aquora-adapter.ts`.
 *
 * ============================================================================
 * WHAT THIS IS (honest labelling)
 * ============================================================================
 * - Soil moisture comes from the **Open-Meteo forecast API** (free, keyless,
 *   CORS-enabled): hourly 0–9cm soil moisture (m³/m³) from ECMWF IFS
 *   land-surface analysis, averaged over the latest 24 hours.
 * - `ndwi` is therefore an **estimated water index**, derived from real
 *   soil-moisture data: -1 (very dry) .. 1 (waterlogged). It is computed
 *   from measured data, never invented — but it must not be presented as a
 *   satellite NDWI product.
 * - When the real AQUORA satellite pipeline exists, implement the interface
 *   against it (see lib/aquora-adapter.ts) and swap the export in
 *   lib/water.ts — the UI needs no other changes.
 * - If any fetch fails, `getFieldWaterIndex` throws and callers fall back
 *   to the demo stub, which stays badged as demo.
 * ============================================================================
 */

import type { AquoraAdapter, FieldWaterIndex } from "./aquora-adapter";

const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

/** Demo-farm fields, pinned to real, distinct coordinates near Faisalabad. */
export const LIVE_FIELDS = [
  { fieldId: "north-field", lat: 31.4904, lon: 73.095 },
  { fieldId: "east-field", lat: 31.4304, lon: 73.185 },
  { fieldId: "south-field", lat: 31.4004, lon: 73.115 },
] as const;

const FIELD_COORDS: Record<string, { lat: number; lon: number }> =
  Object.fromEntries(LIVE_FIELDS.map((f) => [f.fieldId, f]));

interface HourlySoilMoistureResponse {
  hourly?: {
    time?: string[];
    soil_moisture_0_1cm?: (number | null)[];
    soil_moisture_1_3cm?: (number | null)[];
    soil_moisture_3_9cm?: (number | null)[];
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Estimated water index from real volumetric soil moisture (m³/m³).
 * 0.05 (wilting-ish) → -1, 0.40 (near saturation) → +1.
 * This is a proxy, not a satellite NDWI product — see header.
 */
function waterIndexFromSoilMoisture(sm: number): number {
  return clamp(((sm - 0.05) / 0.35) * 2 - 1, -1, 1);
}

export class OpenMeteoWaterAdapter implements AquoraAdapter {
  async getFieldWaterIndex(fieldId: string): Promise<FieldWaterIndex> {
    const coords = FIELD_COORDS[fieldId] ?? {
      lat: 31.4504,
      lon: 73.135,
    };

    // Last 48h of observations + current-day forecast so the latest
    // 24 hours are always covered.
    const url =
      `${FORECAST_API}?latitude=${coords.lat}&longitude=${coords.lon}` +
      `&hourly=soil_moisture_0_1cm,soil_moisture_1_3cm,soil_moisture_3_9cm` +
      `&timezone=auto&past_days=2&forecast_days=1`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Open-Meteo request failed (HTTP ${res.status})`);
    }
    const json = (await res.json()) as HourlySoilMoistureResponse;
    const hourly = json.hourly;
    const times = hourly?.time ?? [];
    if (times.length === 0) {
      throw new Error("Open-Meteo returned no hourly data");
    }

    // Collect the latest 24 hours of per-layer values (0–9cm).
    const samples: number[] = [];
    let latestTime: string | null = null;
    for (let i = times.length - 1; i >= 0 && samples.length < 24 * 3; i--) {
      const layers = [
        hourly?.soil_moisture_0_1cm?.[i],
        hourly?.soil_moisture_1_3cm?.[i],
        hourly?.soil_moisture_3_9cm?.[i],
      ].filter(
        (v): v is number => typeof v === "number" && Number.isFinite(v),
      );
      if (layers.length > 0) {
        if (!latestTime) latestTime = times[i];
        samples.push(...layers);
      }
    }
    if (samples.length === 0 || !latestTime) {
      throw new Error("Open-Meteo returned no usable soil moisture");
    }

    const sm = samples.reduce((a, b) => a + b, 0) / samples.length;
    const soilMoisturePct = clamp(sm * 100, 0, 100);
    return {
      ndwi: waterIndexFromSoilMoisture(sm), // estimated, see header
      soilMoisturePct,
      capturedAt: new Date(latestTime).toISOString(),
    };
  }

  getSourceName(): string {
    return "Live · Open-Meteo (ECMWF IFS land-surface analysis); water index estimated from soil moisture";
  }
}
