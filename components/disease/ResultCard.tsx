"use client";

import { DemoBadge } from "@/components/ui/Badge";
import type { DiseaseAnalysis } from "@/lib/disease-model";

interface ResultCardProps {
  result: DiseaseAnalysis;
  modelName: string;
}

const BAR_COLOURS = ["bg-emerald-400", "bg-amber-400", "bg-orange-600"];

const CONFIDENCE_STYLES: Record<DiseaseAnalysis["confidence"], string> = {
  high: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  medium: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  low: "border-slate-500/30 bg-slate-500/10 text-slate-300",
};

function parsePct(value: string): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
}

/** Results card. Copy must never present the assessment as a real diagnosis. */
export function ResultCard({ result, modelName }: ResultCardProps) {
  return (
    <section
      aria-label="Analysis result"
      className="overflow-hidden rounded-2xl border border-slate-800 bg-night-soft"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 bg-amber-400/10 px-5 py-3">
        <p className="text-sm font-medium text-amber-300">
          Demo mode — heuristic image analysis, not a trained model. This is not
          a real diagnosis; always consult an agricultural extension officer.
        </p>
        <DemoBadge />
      </div>

      <div className="space-y-6 p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Assessment
          </p>
          <h2 className="mt-1 text-xl font-semibold text-slate-50">
            {result.condition}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${CONFIDENCE_STYLES[result.confidence]}`}
            >
              {result.confidence} confidence
            </span>
            <span className="text-xs text-slate-500">via {modelName}</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Pixel indicators
          </p>
          <div className="mt-3 space-y-3">
            {result.indicators.map((indicator, i) => {
              const pctValue = parsePct(indicator.value);
              return (
                <div key={indicator.label}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-slate-300">{indicator.label}</span>
                    <span className="font-mono text-slate-100">
                      {indicator.value}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800"
                    role="img"
                    aria-label={`${indicator.label}: ${indicator.value}`}
                  >
                    <div
                      className={`h-full rounded-full ${BAR_COLOURS[i % BAR_COLOURS.length]}`}
                      style={{ width: `${pctValue}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Share of sampled image pixels matching each colour heuristic —
            illustrative only.
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Recommended next steps
          </p>
          <ul className="mt-2 space-y-2">
            {result.advice.map((tip) => (
              <li key={tip} className="flex gap-2 text-sm text-slate-300">
                <span aria-hidden="true" className="mt-0.5 text-emerald-400">
                  →
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
