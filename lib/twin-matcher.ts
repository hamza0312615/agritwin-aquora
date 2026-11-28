/**
 * Climate-Twin matching engine.
 *
 * Idea: a farm's near-future climate will resemble some other region's
 * present climate. Find the region whose CURRENT climatology is closest to
 * the user's PROJECTED future climatology, then adapt that region's
 * rotation playbook as a concrete starting point.
 *
 * The math is deliberately simple and explainable (a hackathon demo, not a
 * climate model):
 *
 * 1. projectFutureClimate — applies one documented assumption:
 *    +1.2 °C warming and −5 % precipitation. This is a simplified
 *    near-future projection for demo purposes; real downscaling is far
 *    more nuanced.
 * 2. climateDistance — normalized Euclidean distance over three axes:
 *    mean annual temperature, total annual precipitation, and seasonal
 *    temperature amplitude (warmest minus coldest month). Normalization
 *    scales are fixed constants (see below) so every axis contributes
 *    comparably to the distance score.
 * 3. findTwin — projects the user's climate, scores every TWIN_REGION
 *    except the user's own, and returns the closest match plus a per-axis
 *    breakdown so the "why this twin" story is transparent.
 */

import { TWIN_REGIONS, type TwinRegion } from "./twin-regions";

/** Projected climate of the user's location under the demo assumption. */
export interface ProjectedClimate {
  annualTempC: number;
  annualPrecipMm: number;
  tempAmplitudeC: number;
}

/**
 * Input to findTwin: either a TWIN_REGIONS id (we pull the region's
 * representative values and exclude it from candidates) or a raw observed
 * climate triple from the NASA POWER API.
 */
export type TwinInput =
  | string
  | {
      annualTempC: number;
      annualPrecipMm: number;
      tempAmplitudeC: number;
    };

export interface TwinMatch {
  region: TwinRegion;
  /** Unitless normalized distance (lower = better match). */
  distance: number;
  breakdown: {
    tempGap: number; // °C difference on the projected temp axis
    precipGap: number; // % difference on the projected precip axis
    seasonalityGap: number; // °C difference on the amplitude axis
  };
  projected: ProjectedClimate;
  /** Representative values of the matched region (for display). */
  regionClimate: {
    annualTempC: number;
    annualPrecipMm: number;
    tempAmplitudeC: number;
  };
}

// --- Assumptions ----------------------------------------------------------

// Simplified near-future projection for demo purposes.
const WARMING_C = 1.2; // +1.2 °C warming
const PRECIP_FACTOR = 0.95; // −5 % precipitation

// Normalization scales for the Euclidean distance. Chosen so that a
// 1-unit distance means "about one meaningful climate step" on each axis:
// a 5 °C temperature shift, a 400 mm rainfall shift, or an 8 °C change in
// seasonal amplitude each contribute roughly equally.
const TEMP_SCALE_C = 5;
const PRECIP_SCALE_MM = 400;
const AMPLITUDE_SCALE_C = 8;

/**
 * Apply the documented near-future assumption (+1.2 °C, −5 % precip) to an
 * observed climate triple.
 */
export function projectFutureClimate(
  annualTempC: number,
  annualPrecipMm: number,
  tempAmplitudeC: number,
): ProjectedClimate {
  return {
    annualTempC: annualTempC + WARMING_C,
    annualPrecipMm: annualPrecipMm * PRECIP_FACTOR,
    tempAmplitudeC,
  };
}

/**
 * Normalized Euclidean distance between a projected climate and a
 * candidate region's representative climate. Lower is a better match.
 */
export function climateDistance(
  projected: ProjectedClimate,
  region: TwinRegion,
): number {
  const tempGap = projected.annualTempC - region.annualTempC;
  const precipGap = projected.annualPrecipMm - region.annualPrecipMm;
  const amplitudeGap = projected.tempAmplitudeC - region.tempAmplitudeC;

  const dTemp = tempGap / TEMP_SCALE_C;
  const dPrecip = precipGap / PRECIP_SCALE_MM;
  const dAmplitude = amplitudeGap / AMPLITUDE_SCALE_C;

  return Math.sqrt(dTemp * dTemp + dPrecip * dPrecip + dAmplitude * dAmplitude);
}

interface ClimateTriple {
  annualTempC: number;
  annualPrecipMm: number;
  tempAmplitudeC: number;
}

function resolveInput(input: TwinInput): {
  climate: ClimateTriple;
  excludeId: string | null;
} {
  if (typeof input === "string") {
    const region = TWIN_REGIONS.find((r) => r.id === input);
    if (!region) {
      throw new Error(`Unknown twin region id: "${input}".`);
    }
    return {
      climate: {
        annualTempC: region.annualTempC,
        annualPrecipMm: region.annualPrecipMm,
        tempAmplitudeC: region.tempAmplitudeC,
      },
      excludeId: region.id,
    };
  }
  if (
    !Number.isFinite(input.annualTempC) ||
    !Number.isFinite(input.annualPrecipMm) ||
    !Number.isFinite(input.tempAmplitudeC)
  ) {
    throw new Error("Climate input values must be finite numbers.");
  }
  return { climate: input, excludeId: null };
}

/**
 * Find the twin region whose present climate best matches the user's
 * projected future climate. The user's own region is excluded so the twin
 * is always a different, instructive example.
 */
export function findTwin(input: TwinInput): TwinMatch {
  const { climate, excludeId } = resolveInput(input);
  const projected = projectFutureClimate(
    climate.annualTempC,
    climate.annualPrecipMm,
    climate.tempAmplitudeC,
  );

  const candidates = TWIN_REGIONS.filter((r) => r.id !== excludeId);
  if (candidates.length === 0) {
    throw new Error("No candidate regions available for matching.");
  }

  let best: TwinRegion = candidates[0];
  let bestDistance = climateDistance(projected, best);
  for (const region of candidates.slice(1)) {
    const distance = climateDistance(projected, region);
    if (distance < bestDistance) {
      best = region;
      bestDistance = distance;
    }
  }

  const tempGap = Math.abs(projected.annualTempC - best.annualTempC);
  const precipGap =
    projected.annualPrecipMm === 0
      ? 0
      : Math.abs(
          (projected.annualPrecipMm - best.annualPrecipMm) /
            projected.annualPrecipMm,
        ) * 100;
  const seasonalityGap = Math.abs(
    projected.tempAmplitudeC - best.tempAmplitudeC,
  );

  return {
    region: best,
    distance: bestDistance,
    breakdown: { tempGap, precipGap, seasonalityGap },
    projected,
    regionClimate: {
      annualTempC: best.annualTempC,
      annualPrecipMm: best.annualPrecipMm,
      tempAmplitudeC: best.tempAmplitudeC,
    },
  };
}
