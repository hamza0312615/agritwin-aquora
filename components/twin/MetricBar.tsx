interface MetricBarProps {
  label: string;
  /** Your projected value on this axis. */
  you: number;
  /** The twin region's representative value on this axis. */
  twin: number;
  unit: string;
  /** Optional custom formatting, e.g. rounding. */
  format?: (value: number) => string;
}

/**
 * Side-by-side comparison bar: your projected future vs the twin's present
 * climate on one axis. Bar widths are relative to the larger of the two,
 * so the visual gap honestly reflects the numeric gap.
 */
export function MetricBar({
  label,
  you,
  twin,
  unit,
  format = (v) => `${v.toFixed(1)}${unit}`,
}: MetricBarProps) {
  const max = Math.max(you, twin, 0.0001);
  const width = (v: number) => `${Math.max(3, (v / max) * 100)}%`;

  return (
    <div>
      <p className="mb-1.5 text-xs font-medium tracking-wide text-slate-400 uppercase">
        {label}
      </p>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="w-24 shrink-0 text-xs text-slate-500">
            Your future
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400"
              style={{ width: width(you) }}
            />
          </div>
          <span className="w-20 shrink-0 text-right text-xs font-medium text-emerald-300">
            {format(you)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-24 shrink-0 text-xs text-slate-500">Twin today</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-amber-400"
              style={{ width: width(twin) }}
            />
          </div>
          <span className="w-20 shrink-0 text-right text-xs font-medium text-amber-300">
            {format(twin)}
          </span>
        </div>
      </div>
    </div>
  );
}
