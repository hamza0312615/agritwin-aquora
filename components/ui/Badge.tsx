export function DemoBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
      Demo data
    </span>
  );
}

export function LiveBadge() {
  return (
    <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
      <span
        aria-hidden="true"
        className="mr-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"
      />
      Live &middot; NASA POWER
    </span>
  );
}
