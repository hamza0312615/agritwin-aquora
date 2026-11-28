"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TWIN_REGIONS, type TwinRotation } from "@/lib/twin-regions";
import { DemoBadge } from "@/components/ui/Badge";

type PriorityKey = "water" | "income" | "soil";
const PRIORITY_LABEL: Record<PriorityKey, string> = {
  water: "Water saving",
  income: "Income stability",
  soil: "Soil health",
};
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

interface FlatRotation extends TwinRotation {
  regionName: string;
}

const ALL: FlatRotation[] = TWIN_REGIONS.flatMap((r) =>
  r.rotations.map((rot) => ({ ...rot, regionName: r.name })),
);
const byName = (name: string) => ALL.find((r) => r.name === name);
const WORKED = ["Maize–Wheat Diversification", "Rice–Wheat–Green Manure"];
const DEFAULT_SCORES = { water: 3, income: 3, soil: 3 };

function scoreOf(rot: TwinRotation, key: PriorityKey) {
  return (rot.scores ?? DEFAULT_SCORES)[key];
}

export default function ComparePage() {
  const [currentName, setCurrentName] = useState("Wheat–Cotton Relay");
  const [customName, setCustomName] = useState("");
  const [priorities, setPriorities] = useState<PriorityKey[]>([
    "water", "income", "soil",
  ]);

  const move = (i: number, dir: -1 | 1) => {
    const next = [...priorities];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setPriorities(next);
  };

  const columns: TwinRotation[] = useMemo(() => {
    const current: TwinRotation =
      currentName === "__custom"
        ? {
            name: customName.trim() || "Custom rotation",
            crops: [customName.trim() || "Custom rotation"],
            why: "Farmer-entered custom rotation — no demo data yet.",
          }
        : (byName(currentName) ?? ALL[0]);
    const alts = WORKED.filter((n) => n !== current.name)
      .map((n) => byName(n)!)
      .filter(Boolean);
    // If the current rotation is itself a worked alternative, fill the
    // third column with the remaining worked rotation + Wheat–Cotton Relay.
    if (alts.length < 2) {
      const filler = byName("Wheat–Cotton Relay");
      if (filler && filler.name !== current.name) alts.push(filler);
    }
    return [current, ...alts].slice(0, 3);
  }, [currentName, customName]);

  const weights = [3, 2, 1];
  const scored = columns.map((rot) => {
    const total = priorities.reduce(
      (sum, key, i) => sum + weights[i] * scoreOf(rot, key),
      0,
    );
    const weakest = priorities.reduce((a, b) =>
      scoreOf(rot, a) <= scoreOf(rot, b) ? a : b,
    );
    return { rot, total, weakest };
  });
  const winner = [...scored].sort((a, b) => b.total - a.total)[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/twin" className="text-sm text-amber-300 underline">
        ← Back to Climate Twin
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-slate-50">
        Compare crop rotations
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
        Compare at least three rotations, including your current one, with
        reasons, evidence, benefits, gaps and risks — written for local
        review. Rotations below are the demo&apos;s existing illustrative
        rotations, <strong>not field-specific agronomic advice</strong>:
        validate with local agronomists before planting.
      </p>
      <p className="mt-3 flex flex-wrap gap-2">
        <DemoBadge />
        <span className="text-xs text-slate-500">
          SMAP, ECOSTRESS, GPM, Landsat, MODIS, GRACE/GRACE-FO, SRTM, GEDI
          dataset links: link pending — not shown as live.
        </span>
      </p>

      {/* Step 1 — farmer inputs */}
      <section className="mt-6 rounded-2xl border border-slate-800 bg-night-soft p-5">
        <h2 className="text-lg font-bold text-slate-50">
          Step 1 — Your current rotation &amp; priorities
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-slate-300">
            Current rotation
            <select
              value={currentName}
              onChange={(e) => setCurrentName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-night px-3 py-2 text-slate-100"
            >
              {ALL.map((r) => (
                <option key={`${r.regionName}-${r.name}`} value={r.name}>
                  {r.name} ({r.regionName})
                </option>
              ))}
              <option value="__custom">Custom — type your own</option>
            </select>
          </label>
          {currentName === "__custom" && (
            <label className="block text-sm text-slate-300">
              Your rotation (free text)
              <input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Wheat–Mustard–Fallow"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-night px-3 py-2 text-slate-100"
              />
            </label>
          )}
          <div className="text-sm text-slate-300">
            <p className="mb-1">
              Rank your priorities (your ranking drives the score — it is
              shown, not hidden):
            </p>
            <ol className="space-y-1">
              {priorities.map((key, i) => (
                <li key={key} className="flex items-center gap-2">
                  <span className="w-24 font-medium text-slate-100">
                    {i + 1}. {PRIORITY_LABEL[key]}
                  </span>
                  <span className="text-xs text-slate-500">
                    weight ×{weights[i]}
                  </span>
                  <button
                    type="button"
                    aria-label={`Move ${PRIORITY_LABEL[key]} up`}
                    onClick={() => move(i, -1)}
                    className="rounded border border-slate-700 px-2 py-0.5 text-xs"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${PRIORITY_LABEL[key]} down`}
                    onClick={() => move(i, 1)}
                    className="rounded border border-slate-700 px-2 py-0.5 text-xs"
                  >
                    ↓
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Farm location defaults to the twin matcher&apos;s location
          (Faisalabad in the app today); changing it re-runs the twin match
          on <Link href="/twin" className="underline">/twin</Link> first.
        </p>
      </section>

      {/* Step 2 — comparison table */}
      <section className="mt-6 overflow-x-auto">
        <h2 className="text-lg font-bold text-slate-50">
          Step 2 — Side-by-side comparison
        </h2>
        <table className="mt-4 w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-32 p-3 text-left align-top text-slate-500" />
              {columns.map((rot, i) => (
                <th
                  key={rot.name}
                  className="p-3 text-left align-top text-slate-50"
                >
                  {i === 0 ? "Current: " : "Alternative: "}
                  {rot.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-slate-300">
            <tr className="border-t border-slate-800">
              <th className="p-3 text-left align-top text-slate-500">
                Season timeline
              </th>
              {columns.map((rot) => (
                <td key={rot.name} className="p-3 align-top">
                  {rot.crops.join(" → ")}
                  <span className="block text-xs text-slate-500">
                    Order as listed in the demo dataset.
                  </span>
                </td>
              ))}
            </tr>
            <tr className="border-t border-slate-800">
              <th className="p-3 text-left align-top text-slate-500">
                Why it fits
              </th>
              {columns.map((rot) => (
                <td key={rot.name} className="p-3 align-top">{rot.why}</td>
              ))}
            </tr>
            <tr className="border-t border-slate-800">
              <th className="p-3 text-left align-top text-slate-500">
                Evidence
              </th>
              {columns.map((rot) => (
                <td key={rot.name} className="p-3 align-top text-xs leading-relaxed">
                  Live NASA POWER climatology is fetched on /twin and badged
                  Live there; this comparison reuses the demo rotations.
                  Soil scoring is a demo formula; water/soil inputs are
                  badged per source on their own pages. SMAP / ECOSTRESS /
                  GPM / Landsat / MODIS / GRACE / SRTM / GEDI: link pending.
                </td>
              ))}
            </tr>
            {(
              [
                ["Benefits", "benefits"],
                ["Gaps", "gaps"],
                ["Risks", "risks"],
              ] as const
            ).map(([label, field]) => (
              <tr key={label} className="border-t border-slate-800">
                <th className="p-3 text-left align-top text-slate-500">
                  {label}
                </th>
                {columns.map((rot) => (
                  <td key={rot.name} className="p-3 align-top">
                    {rot[field]?.length ? (
                      <ul className="list-disc space-y-1 pl-4">
                        {rot[field]!.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-slate-500">
                        Not in the demo dataset yet.
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-slate-800">
              <th className="p-3 text-left align-top text-slate-500">
                Bare-field months
              </th>
              {columns.map((rot) => (
                <td key={rot.name} className="p-3 align-top">
                  <div className="flex flex-wrap gap-1">
                    {MONTHS.map((m, mi) => (
                      <span
                        key={m}
                        className={`rounded px-1.5 py-0.5 text-xs ${
                          (rot.bareMonths ?? []).includes(mi)
                            ? "bg-red-500/20 text-red-300 ring-1 ring-red-500/40"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                  <span className="mt-1 block text-xs text-slate-500">
                    Red = no crop cover (illustrative).
                  </span>
                </td>
              ))}
            </tr>
            <tr className="border-t border-slate-800">
              <th className="p-3 text-left align-top text-slate-500">
                Priority score
              </th>
              {scored.map(({ rot, total }) => (
                <td key={rot.name} className="p-3 align-top">
                  <span className="text-xl font-bold text-amber-300">
                    {total}
                  </span>
                  <span className="text-slate-500"> / 30</span>
                  <span className="block text-xs text-slate-500">
                    Weights {priorities
                      .map((k, i) => `${PRIORITY_LABEL[k]} ×${weights[i]}`)
                      .join(", ")}; ratings 1–5, illustrative demo ratings.
                  </span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>

      {/* Step 3 — recommendation */}
      <section className="mt-6 rounded-2xl border border-amber-400/20 bg-night-soft p-5">
        <h2 className="text-lg font-bold text-slate-50">
          Step 3 — Recommendation
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          With your ranking ({priorities
            .map((k) => PRIORITY_LABEL[k])
            .join(" > ")}), the highest priority-weighted rotation is{" "}
          <strong className="text-slate-50">{winner.rot.name}</strong> (
          {winner.total}/30) — accepting the trade-off that it scores
          lowest on {PRIORITY_LABEL[winner.weakest]} among your priorities.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Green badge = live NASA data; amber badge = clearly-marked
          demo/illustrative. The disease analyser stays a side feature on
          /disease — this comparison is the statement&apos;s core.
        </p>
      </section>
    </main>
  );
}
