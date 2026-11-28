/**
 * Soil health scoring — self-contained, illustrative model. Demo data only.
 *
 * ============================================================================
 * SCORING FORMULA (documented here; demo values → badge with <DemoBadge />)
 * ============================================================================
 *
 * Inputs: 12 monthly readings of { ndvi, moisture } where
 *   - ndvi:     NDVI vegetation index, 0 .. 1 (higher = healthier canopy)
 *   - moisture: volumetric soil moisture, 0 .. 100 (%)
 *
 * Components (each 0 .. 100, then weighted):
 *   1. vigour (weight 50%)  — mean of the most recent 3 months' NDVI,
 *                              linearly mapped from [0.2, 0.8] → [0, 100].
 *   2. moisture (weight 30%) — mean moisture over all 12 months,
 *                              linearly mapped from [10, 40]% → [0, 100].
 *   3. stability (weight 20%) — 100 − (stddev of 12-month NDVI × 500),
 *                                clamped to [0, 100]; steady canopies score
 *                                higher than erratic ones.
 *
 *   score = 0.5 × vigour + 0.3 × moisture + 0.2 × stability, rounded 0–100.
 *
 * Trend: compare mean NDVI of the most recent 6 months against the previous
 * 6 months. Difference > +0.05 → "improving"; < −0.05 → "declining";
 * otherwise "stable".
 * ============================================================================
 */

export interface SoilMonth {
  ndvi: number; // 0..1
  moisture: number; // 0..100 (%)
  demo: true;
}

export interface SoilHealthResult {
  score: number; // 0..100
  trend: "improving" | "stable" | "declining";
  components: {
    vigour: number;
    moisture: number;
    stability: number;
  };
}

const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

const mapRange = (v: number, lo: number, hi: number): number =>
  clamp(((v - lo) / (hi - lo)) * 100, 0, 100);

const mean = (xs: number[]): number =>
  xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length;

const stddev = (xs: number[]): number => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length);
};

/** Score a 12-month soil history with the formula documented above. */
export function soilHealthScore(history: SoilMonth[]): SoilHealthResult {
  const ndvis = history.map((h) => h.ndvi);
  const moistures = history.map((h) => h.moisture);

  const vigour = mapRange(mean(ndvis.slice(-3)), 0.2, 0.8);
  const moisture = mapRange(mean(moistures), 10, 40);
  const stability = clamp(100 - stddev(ndvis) * 500, 0, 100);

  const score = Math.round(
    clamp(0.5 * vigour + 0.3 * moisture + 0.2 * stability, 0, 100),
  );

  const recent = mean(ndvis.slice(-6));
  const earlier = mean(ndvis.slice(0, 6));
  const diff = recent - earlier;
  const trend: SoilHealthResult["trend"] =
    diff > 0.05 ? "improving" : diff < -0.05 ? "declining" : "stable";

  return {
    score,
    trend,
    components: {
      vigour: Math.round(vigour),
      moisture: Math.round(moisture),
      stability: Math.round(stability),
    },
  };
}

/**
 * Demo field list shared by the Alerts page soil cards.
 */
export const DEMO_FIELDS = [
  { fieldId: "north-field", fieldName: "North Field", crop: "Wheat" },
  { fieldId: "east-field", fieldName: "East Field", crop: "Cotton" },
  { fieldId: "south-field", fieldName: "South Field", crop: "Sugarcane" },
] as const;

/**
 * 12 months of demo NDVI/moisture readings per field, flagged demo. Values
 * are illustrative — badge any card built from them with <DemoBadge />.
 */
export function getDemoSoilHistory(fieldId: string): SoilMonth[] {
  const base: Record<string, { ndviStart: number; ndviEnd: number; moisture: number }> = {
    "north-field": { ndviStart: 0.42, ndviEnd: 0.62, moisture: 26 },
    "east-field": { ndviStart: 0.55, ndviEnd: 0.4, moisture: 17 },
    "south-field": { ndviStart: 0.5, ndviEnd: 0.53, moisture: 31 },
  };
  const cfg = base[fieldId] ?? { ndviStart: 0.45, ndviEnd: 0.5, moisture: 24 };

  return Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    // Smooth ramp plus a small seasonal wave; purely illustrative.
    const ndvi = cfg.ndviStart + (cfg.ndviEnd - cfg.ndviStart) * t + 0.06 * Math.sin(t * Math.PI * 2);
    const moisture = cfg.moisture + 5 * Math.sin(t * Math.PI * 2 + 1);
    return {
      ndvi: clamp(ndvi, 0, 1),
      moisture: clamp(moisture, 0, 100),
      demo: true as const,
    };
  });
}
