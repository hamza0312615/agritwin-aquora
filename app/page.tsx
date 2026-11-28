import Link from "next/link";
import { DemoBadge, LiveBadge } from "@/components/ui/Badge";

const steps = [
  {
    n: "1",
    title: "We read your farm's climate from NASA data",
    body: "Tell us where your farm is and we pull decades of NASA Earth observations — temperature, rainfall, and growing-season patterns — to build your farm's climate fingerprint.",
  },
  {
    n: "2",
    title: "We find your climate twin",
    body: "We scan a global climate map for the region whose present-day climate matches your farm's projected future — a place already living, and adapting to, the conditions heading your way.",
  },
  {
    n: "3",
    title: "You get guidance proven there",
    body: "We translate what works on your twin's fields into practical advice: which rotations hold up, how to manage water, and which disease risks to watch for.",
  },
];

const features = [
  {
    href: "/twin",
    accent: "emerald",
    title: "Climate-Twin Matcher",
    body: "Discover the region whose climate today mirrors your farm's tomorrow — and borrow its playbook.",
    icon: (
      <svg
        className="h-6 w-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.9 5.7 3.9 9S14.5 18.4 12 21c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3z" />
      </svg>
    ),
  },
  {
    href: "/water",
    accent: "sky",
    title: "Water Dashboard",
    body: "Track rainfall, evapotranspiration, and irrigation needs so every drop is accounted for.",
    icon: (
      <svg
        className="h-6 w-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 1 1-13 0C5.5 10 12 3 12 3z" />
      </svg>
    ),
  },
  {
    href: "/disease",
    accent: "amber",
    title: "Disease Analyzer",
    body: "Spot the crop diseases your shifting climate favours — before they reach your fields.",
    icon: (
      <svg
        className="h-6 w-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: "/alerts",
    accent: "emerald",
    title: "Storm & Rain Alerts + Soil Health",
    body: "Get ahead of storms, floods, and droughts while keeping a live read on your soil's health.",
    icon: (
      <svg
        className="h-6 w-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        aria-hidden="true"
      >
        <path d="M17.5 18a4.5 4.5 0 0 0 .4-9A6 6 0 0 0 6.2 10.5 3.8 3.8 0 0 0 7 18h10.5z" />
        <path
          d="M12 12l-1.5 3H13l-1.5 3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const accentText: Record<string, string> = {
  emerald: "text-emerald-400",
  sky: "text-sky-400",
  amber: "text-amber-400",
};

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/60 px-3 py-1 text-xs font-medium tracking-wide text-slate-300">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-emerald-400"
          />
          Field Shift: Adapting Farms with NASA Data
        </p>
        <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
          Terra<span className="text-emerald-400">Twin</span>
        </h1>
        <p className="mt-3 text-xl font-medium text-slate-200 sm:text-2xl">
          Climate-Twin Farming Intelligence
        </p>
        <p className="mt-3 max-w-2xl text-sm text-slate-400">
          Team DevTech &middot; NASA Space Apps Challenge 2026 &middot; Field
          Shift: Adapting Farms with NASA Data
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/twin"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.35)] transition hover:bg-emerald-400"
          >
            Find your climate twin
          </Link>
          <Link
            href="#how"
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            See how it works
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <LiveBadge />
          <DemoBadge />
        </div>
      </section>

      {/* The challenge */}
      <section className="border-y border-slate-800/70 bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            The challenge
          </h2>
          <div className="mt-6 grid gap-5 text-slate-300 md:grid-cols-3">
            <p className="leading-relaxed">
              Across the world, farmers are farming a moving target.
              Temperatures are shifting, rainfall patterns are changing, and
              seasons no longer arrive when they used to. The crop rotations
              that worked for a generation are quietly becoming less reliable.
            </p>
            <p className="leading-relaxed">
              At the same time, water is getting scarcer, soils are losing
              health, and new pests and diseases are appearing where they never
              thrived before. These pressures don&rsquo;t arrive one at a
              time &mdash; they stack, season after season.
            </p>
            <p className="leading-relaxed">
              AgriTwin is our answer for the Field Shift challenge: a
              decision-support concept that turns NASA Earth observations into
              practical rotation, water, and disease guidance &mdash; by
              learning from regions already living your farm&rsquo;s future
              climate today.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          How it works
        </h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <li
              key={s.n}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400/15 text-base font-bold text-emerald-300">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-white">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          What AgriTwin does
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {features.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className="group rounded-xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-emerald-400/40 hover:bg-slate-900/80"
            >
              <div className={accentText[f.accent]}>{f.icon}</div>
              <h3 className="mt-4 text-lg font-semibold text-white group-hover:text-emerald-300">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {f.body}
              </p>
              <span className="mt-4 inline-block text-sm font-medium text-emerald-400">
                Open &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Honesty strip */}
      <section className="border-y border-slate-800/70 bg-slate-900/40">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-3 px-4 py-6 sm:flex-row sm:items-center sm:px-6">
          <div className="flex shrink-0 items-center gap-2">
            <LiveBadge />
            <DemoBadge />
          </div>
          <p className="text-sm text-slate-400">
            Live NASA data in this prototype is always badged{" "}
            <span className="font-medium text-emerald-300">
              &ldquo;Live &middot; NASA POWER&rdquo;
            </span>{" "}
            &mdash; everything else is clearly marked{" "}
            <span className="font-medium text-amber-300">
              &ldquo;Demo data&rdquo;
            </span>
            .
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-sm text-slate-500">
          Team DevTech &middot; NASA Space Apps Challenge 2026
        </p>
      </footer>
    </div>
  );
}
