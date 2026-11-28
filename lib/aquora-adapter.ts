/**
 * AQUORA adapter — the seam between AgriTwin and the team's REAL satellite
 * water pipeline (AQUORA).
 *
 * ============================================================================
 * HOW TO PLUG IN THE REAL AQUORA PIPELINE
 * ============================================================================
 *
 * 1. Write a new class (e.g. `LiveAquoraAdapter` in
 *    `lib/live-aquora-adapter.ts`, or in this file) that implements the
 *    `AquoraAdapter` interface below. Its `getFieldWaterIndex()` should call
 *    the real AQUORA service — e.g. an HTTP endpoint that returns the latest
 *    satellite-derived NDWI (Normalised Difference Water Index) and volumetric
 *    soil-moisture estimate for a field, plus the observation timestamp.
 *
 *    Example sketch:
 *
 *      export class LiveAquoraAdapter implements AquoraAdapter {
 *        async getFieldWaterIndex(fieldId: string) {
 *          const res = await fetch(`${process.env.AQUORA_API_URL}/fields/${fieldId}/water`);
 *          const json = await res.json();
 *          return {
 *            ndwi: json.ndwi,                 // -1 .. 1
 *            soilMoisturePct: json.moisture, // 0 .. 100 (% volumetric)
 *            capturedAt: json.observed_at,   // ISO 8601
 *          };
 *        }
 *        getSourceName() { return "AQUORA · live satellite pipeline"; }
 *      }
 *
 * 2. In `lib/water.ts`, change the exported adapter instance to the live one:
 *
 *      export const aquora = new LiveAquoraAdapter();
 *
 *    (replacing `export const aquora = new DemoAquoraAdapter();`)
 *
 * 3. The Water page (`app/water/page.tsx`) already reads through this
 *    interface and re-badges panels from `DemoBadge` to `LiveBadge` once
 *    `aquora.getSourceName()` reports the live pipeline — no UI edits needed.
 *
 * 4. Contract rules: keep `ndwi` in [-1, 1], `soilMoisturePct` in [0, 100],
 *    and `capturedAt` an ISO 8601 string. Never return placeholder values
 *    from the live adapter — the UI presents adapter data as LIVE.
 * ============================================================================
 */

export interface FieldWaterIndex {
  /** Normalised Difference Water Index, -1 (dry) .. 1 (waterlogged). */
  ndwi: number;
  /** Volumetric soil moisture, 0 .. 100 (%). */
  soilMoisturePct: number;
  /** ISO 8601 timestamp of the satellite observation. */
  capturedAt: string;
}

export interface AquoraAdapter {
  getFieldWaterIndex(fieldId: string): Promise<FieldWaterIndex>;
  /** Human-readable source label shown next to badges. */
  getSourceName(): string;
}

/**
 * Demo stub: returns plausible-but-fake satellite values so the Water page
 * renders before the real AQUORA pipeline is connected. Every value shown
 * from this adapter is badged "Demo data" in the UI.
 */
export class DemoAquoraAdapter implements AquoraAdapter {
  private static readonly DEMO_VALUES: Record<
    string,
    { ndwi: number; soilMoisturePct: number }
  > = {
    "north-field": { ndwi: 0.28, soilMoisturePct: 24 },
    "east-field": { ndwi: 0.12, soilMoisturePct: 16 },
    "south-field": { ndwi: 0.42, soilMoisturePct: 33 },
  };

  async getFieldWaterIndex(fieldId: string): Promise<FieldWaterIndex> {
    const values =
      DemoAquoraAdapter.DEMO_VALUES[fieldId] ?? { ndwi: 0.2, soilMoisturePct: 22 };
    return {
      ndwi: values.ndwi,
      soilMoisturePct: values.soilMoisturePct,
      // Clearly a demo timestamp — set when the value was fabricated.
      capturedAt: new Date().toISOString(),
    };
  }

  getSourceName(): string {
    return "AQUORA (demo stub — real pipeline not connected)";
  }
}
