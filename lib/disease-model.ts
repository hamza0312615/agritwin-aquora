/**
 * Disease analysis model interface for the AgriTwin Disease Analyzer.
 *
 * ============================================================================
 * HOW TO DROP IN A REAL MODEL LATER
 * ============================================================================
 * The current implementation (`DemoDiseaseModel`) is a transparent, rule-based
 * pixel heuristic — it is NOT a trained model and must never be presented as
 * one. To replace it with a real plant-disease classifier (e.g. a TensorFlow.js
 * model trained on PlantVillage):
 *
 *   1. Install TensorFlow.js:          `npm install @tensorflow/tfjs`
 *   2. Place the converted model files (model.json + .bin shards) under
 *      `public/models/disease/` so they are served at `/models/disease/model.json`.
 *   3. Create a new class implementing the `DiseaseModel` interface, e.g.
 *      `lib/plantvillage-model.ts`:
 *
 *         import * as tf from "@tensorflow/tfjs";
 *         import type { DiseaseAnalysis, DiseaseModel, ImageData } from "./disease-model";
 *
 *         export class PlantVillageModel implements DiseaseModel {
 *           readonly name = "PlantVillage-style classifier (tfjs)";
 *           readonly demoMode = false;   // <-- flip to false so the UI
 *                                        //     drops the demo banner logic
 *           private model: tf.GraphModel | null = null;
 *
 *           async analyze(image: ImageData): Promise<DiseaseAnalysis> {
 *             this.model ??= await tf.loadGraphModel("/models/disease/model.json");
 *             // Resize to the model's input size, normalise to [0,1],
 *             // run inference, take argmax, map the class index to a
 *             // human-readable condition label, and return advice.
 *             ...
 *           }
 *         }
 *
 *   4. In the disease page, swap the import/export:
 *         export const diseaseModel: DiseaseModel = new PlantVillageModel();
 *      and render results behind `!diseaseModel.demoMode` checks (show the
 *      live badge instead of the demo banner) — see `app/disease/page.tsx`.
 *
 * IMPORTANT: even with a real model, plant-disease image classification is a
 * decision-support aid, not a diagnosis. Keep the "consult an agricultural
 * extension officer" guidance in the UI regardless of the backend.
 * ============================================================================
 */

/** Result of analysing one plant image. */
export interface DiseaseAnalysis {
  /** Human-readable condition summary. In demo mode this MUST contain
   *  the literal text "(demo assessment)" so it can never be mistaken for a
   *  real diagnosis. */
  condition: string;
  /** Model confidence in the assessment. */
  confidence: "low" | "medium" | "high";
  /** Key numeric indicators that led to the assessment. */
  indicators: { label: string; value: string }[];
  /** Generic, best-practice next steps. */
  advice: string[];
  /** True when the result came from the demo heuristic rather than a
   *  trained model. The UI must flag this prominently. */
  demoMode: boolean;
}

/** Pluggable backend behind the Disease Analyzer UI. */
export interface DiseaseModel {
  /** Display name shown in the UI. */
  readonly name: string;
  /** Whether this backend is a demo/stub rather than a trained model. */
  readonly demoMode: boolean;
  /** Analyse an image and return a structured assessment. */
  analyze(image: ImageData): Promise<DiseaseAnalysis>;
}

interface PixelStats {
  greenPct: number;
  yellowPct: number;
  brownPct: number;
  sampled: number;
}

function rgbToHsv(r: number, g: number, b: number): {
  h: number;
  s: number;
  v: number;
} {
  const rp = r / 255;
  const gp = g / 255;
  const bp = b / 255;
  const max = Math.max(rp, gp, bp);
  const min = Math.min(rp, gp, bp);
  const delta = max - min;
  let h = 0;
  if (delta > 0) {
    if (max === rp) h = 60 * (((gp - bp) / delta) % 6);
    else if (max === gp) h = 60 * ((bp - rp) / delta + 2);
    else h = 60 * ((rp - gp) / delta + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : delta / max;
  return { h, s, v: max };
}

/**
 * Classify pixels with simple HSV rules and count the share of each class.
 * This is a deliberately transparent demo heuristic — useful for the
 * hackathon UI flow, not for agronomy.
 */
function classifyPixels(image: ImageData): PixelStats {
  const { data, width, height } = image;
  // Stride-sample so even 12MP phone photos are analysed in a bounded,
  // predictable number of steps (~65k samples).
  const stride = Math.max(1, Math.floor(Math.max(width, height) / 256));
  let green = 0;
  let yellow = 0;
  let brown = 0;
  let sampled = 0;
  for (let y = 0; y < height; y += stride) {
    for (let x = 0; x < width; x += stride) {
      const i = (y * width + x) * 4;
      const alpha = data[i + 3];
      if (alpha < 128) continue; // ignore transparent pixels
      const { h, s, v } = rgbToHsv(data[i], data[i + 1], data[i + 2]);
      sampled += 1;
      if (s < 0.12 || v < 0.08) continue; // near-grey / near-black, uninformative
      if (v < 0.25) {
        brown += 1; // dark necrotic-looking tissue
      } else if (h >= 10 && h < 45 && s > 0.2 && v < 0.65) {
        brown += 1; // brown spot hue
      } else if (h >= 35 && h < 75 && s > 0.18 && v > 0.2) {
        yellow += 1; // yellowing / chlorotic hue
      } else if (h >= 75 && h < 170 && s > 0.15 && v > 0.15) {
        green += 1; // healthy-looking green canopy
      }
    }
  }
  const safe = Math.max(1, sampled);
  return {
    greenPct: (green / safe) * 100,
    yellowPct: (yellow / safe) * 100,
    brownPct: (brown / safe) * 100,
    sampled,
  };
}

const pct = (n: number): string => `${n.toFixed(1)}%`;

const GENERAL_ADVICE = [
  "Consult a local agricultural extension officer or plant clinic before acting — this tool is not a diagnosis.",
  "Avoid overhead irrigation; water at the base of plants to keep foliage dry.",
  "Remove and dispose of clearly affected leaves — do not compost them.",
  "Clean tools and hands between plants to avoid spreading anything further.",
];

/**
 * Demo implementation: a real pixel heuristic, a transparently fake model.
 * Every condition string carries "(demo assessment)" so results can never be
 * presented as a genuine diagnosis.
 */
export class DemoDiseaseModel implements DiseaseModel {
  readonly name = "Demo heuristic analyzer";
  readonly demoMode = true;

  async analyze(image: ImageData): Promise<DiseaseAnalysis> {
    // Keep the async signature so the UI can swap in a real model later
    // without changing call sites.
    await Promise.resolve();
    const stats = classifyPixels(image);
    const { greenPct, yellowPct, brownPct } = stats;

    const indicators: DiseaseAnalysis["indicators"] = [
      { label: "Green canopy", value: pct(greenPct) },
      { label: "Yellowing / chlorotic", value: pct(yellowPct) },
      { label: "Brown / necrotic-looking", value: pct(brownPct) },
    ];

    if (brownPct >= 5) {
      return {
        condition: "Possible leaf-spot-type symptoms (demo assessment)",
        confidence: brownPct >= 12 ? "high" : "medium",
        indicators,
        advice: [
          `Brown or necrotic-looking pixels cover ${pct(
            brownPct
          )} of the sampled image area (demo heuristic).`,
          "Isolate affected plants from healthy ones where practical.",
          "Avoid overhead irrigation; water at the base of plants.",
          "Consult a local agricultural extension officer for a real diagnosis — bring the leaf sample if asked.",
        ],
        demoMode: true,
      };
    }

    if (yellowPct >= 15) {
      return {
        condition: "Possible nutrient stress or early chlorosis (demo assessment)",
        confidence: yellowPct >= 30 ? "high" : "medium",
        indicators,
        advice: [
          `Yellowing covers ${pct(
            yellowPct
          )} of the sampled image area (demo heuristic).`,
          "Check watering and drainage — both drought and waterlogging yellow leaves.",
          "Consider a soil test for nitrogen, iron, or magnesium before adding fertiliser.",
          "Avoid overhead irrigation; water at the base of plants.",
          "Consult a local agricultural extension officer for a real diagnosis.",
        ],
        demoMode: true,
      };
    }

    if (greenPct >= 50) {
      return {
        condition: "No obvious stress detected (demo assessment)",
        confidence: greenPct >= 75 ? "high" : "medium",
        indicators,
        advice: [
          `About ${pct(greenPct)} of the sampled image looks like healthy green canopy (demo heuristic).`,
          "Keep monitoring — recheck the same plants weekly through the season.",
          "Maintain regular watering and good field sanitation.",
        ],
        demoMode: true,
      };
    }

    return {
      condition: "Inconclusive image (demo assessment)",
      confidence: "low",
      indicators,
      advice: [
        "The photo did not contain enough clear leaf pixels for the demo heuristic.",
        "Retake the photo in daylight, closer to the leaf, with the leaf filling the frame.",
        "Avoid blur, heavy shadows, or other plants in the background.",
        ...GENERAL_ADVICE.slice(0, 1),
      ],
      demoMode: true,
    };
  }
}

/** The model backend used by the Disease Analyzer page. Swap this line for a
 *  real `DiseaseModel` implementation (see the comment block at the top). */
export const diseaseModel: DiseaseModel = new DemoDiseaseModel();
