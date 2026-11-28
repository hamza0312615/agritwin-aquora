import type { ReactNode } from "react";

interface RegionCardProps {
  name: string;
  country: string;
  description: string;
  children?: ReactNode;
  /** Badges shown next to the region title (e.g. DemoBadge). */
  badges?: ReactNode;
}

/** Hero card for the matched twin region. */
export function RegionCard({
  name,
  country,
  description,
  children,
  badges,
}: RegionCardProps) {
  return (
    <section
      aria-label={`Twin region: ${name}, ${country}`}
      className="rounded-2xl border border-amber-400/20 bg-night-soft p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-2xl font-bold text-slate-50">{name}</h3>
        <span className="text-sm text-slate-400">{country}</span>
        {badges}
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
        {description}
      </p>
      {children ? <div className="mt-5 space-y-4">{children}</div> : null}
    </section>
  );
}
