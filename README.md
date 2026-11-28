# AgriTwin — Climate-Twin Farming Intelligence

**Team DevTech · NASA Space Apps Challenge 2026 · "Field Shift: Adapting Farms with NASA Data"**

AgriTwin is a decision-support concept that matches farms with their **climate twin** — a region on Earth whose *current* climate resembles what the farmer's *near-future* climate is projected to be — and turns that match into practical crop-rotation, water, and disease guidance, powered by NASA Earth observations.

> **Honesty first:** every number shown in the app is either genuinely fetched from a free NASA API (badged **Live · NASA POWER**) or clearly marked **Demo data**. Nothing is faked. See [What's live vs demo](#whats-live-vs-demo) below.

## Capital Youth Expo 2026 — Innovation Sprint (Competition 04-HK)

Track 4: Smart Agriculture & Climate. Solo entry: Muhammad Hamza, IST, DevTech Labs.
Live demo: <PASTE VERCEL LINK AFTER RE-IMPORT> · Video walkthrough: <PASTE LINK>

### What was built during the competition window (16–28 Nov 2026)
- AQUORA framing and satellite-water narrative; the AQUORA adapter
  (`lib/aquora-adapter.ts`) connecting the app to the satellite pipeline.
- Offline-safe fallback with honesty badges (live NASA data vs clearly badged demo data).

### What pre-dates the window (disclosed, per the originality rule)
- The AgriTwin web app base was built earlier for NASA Space Apps 2026 ("Field Shift").
  It is entered here as the working product through which AQUORA is presented, with the
  in-window work above. No code is presented as built in-window that was not.

### External APIs / libraries (disclosed, per the rulebook)
- NASA POWER API (keyless, live climate/rainfall data) · No other paid services.
- Next.js + TypeScript + Tailwind CSS. No API keys, no accounts, no env vars needed.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
cd ~/workspace/devtech-fieldshift
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No API keys, no accounts, no environment variables.

Production check:

```bash
npm run build   # must pass cleanly
npm start
```

## Architecture

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. No extra runtime dependencies — charts are inline SVG, icons are text/emoji-free CSS.

```
app/
  page.tsx            Landing page (hero, challenge story, how-it-works, feature cards)
  layout.tsx          Metadata + sticky nav (/, /twin, /water, /disease, /alerts)
  twin/page.tsx       Climate-Twin matcher
  water/page.tsx      Water dashboard
  disease/page.tsx    Disease analyzer (photo upload)
  alerts/page.tsx     Storm/rain alerts + soil health scores
components/
  ui/Badge.tsx        DemoBadge ("Demo data") / LiveBadge ("Live · NASA POWER")
  site/SiteNav.tsx    Responsive navigation
  twin/               RegionCard, MetricBar
  disease/            UploadZone, ResultCard
lib/
  nasa-power.ts       Typed client for the free NASA POWER API (no key)
  twin-regions.ts     12 global farming regions (representative climatology)
  twin-matcher.ts     Future projection + explainable distance metric
  water.ts            Rainfall fetch, demo field state, irrigation advice rules
  aquora-adapter.ts   Hook for the real AQUORA satellite pipeline
  alerts.ts           Alert rules over daily weather + demo storm events
  soil.ts             Documented soil-health scoring formula
  disease-model.ts    DiseaseModel interface + transparent demo classifier
```

### How the climate-twin matcher works (`lib/twin-matcher.ts`)

1. **Read your farm's climate** — monthly temperature and precipitation climatology from the NASA POWER API for the chosen location (default: Faisalabad, Punjab, Pakistan).
2. **Project the near future** — a deliberately simple, documented assumption: **+1.2 °C warming, −5 % precipitation** (clearly labelled as a demo assumption, not a climate model).
3. **Find the twin** — normalized Euclidean distance over (annual temperature, annual precipitation, temperature seasonality) against 12 farming regions; your own region is always excluded. The per-axis breakdown is shown so the match is explainable, not a black box.
4. **Adapt the playbook** — the twin's real crop rotations are presented with agronomic rationale, labelled as illustrative advice to validate locally.

### Plugging in the real AQUORA pipeline (`lib/aquora-adapter.ts`)

The water dashboard ships with `DemoAquoraAdapter` (clearly badged demo values). To connect the real satellite pipeline:

1. Implement the `AquoraAdapter` interface (`getFieldWaterIndex`, `getSourceName`).
2. Swap the export used in `lib/water.ts`.
3. The UI re-badges automatically via `getSourceName()` — no component changes needed.

### Swapping in a real disease model (`lib/disease-model.ts`)

`DemoDiseaseModel` does genuine pixel analysis (HSV green/yellowing/brown-necrotic shares) but is a **heuristic, not a trained classifier** — the UI says "Demo mode" throughout and never presents a real diagnosis. To upgrade: implement the `DiseaseModel` interface with a TensorFlow.js (e.g. PlantVillage-style) model, set `demoMode = false`, and swap the `diseaseModel` export. The page, upload flow, and result card work unchanged.

## What's live vs demo

| Feature | Data | Badge |
|---|---|---|
| Twin matcher: your farm's climatology | NASA POWER climatology API (T2M, PRECTOTCORR), live | Live · NASA POWER |
| Twin matcher: region dataset & rotations | Representative values compiled for the demo | Demo data |
| Twin matcher: future projection (+1.2 °C / −5 %) | Simplified demo assumption, stated in UI | Demo data |
| Water: 14-day rainfall | NASA POWER daily API, live | Live · NASA POWER |
| Water: NDWI index, soil moisture per field | Illustrative values | Demo data (AQUORA hook ready) |
| Irrigation advice | Rule-based on live rain + demo moisture | Mixed badges per input |
| Alerts: heat/rain/wind alerts | Derived from live 30-day NASA POWER data | Live · NASA POWER |
| Alerts: storm events | Illustrative examples | Demo data |
| Soil health score & trends | Illustrative scoring model, formula in code | Demo data |
| Disease analyzer | Real pixel heuristic, **not** a trained model | Demo mode banners |

## Hackathon demo tips

1. **Open on `/twin`** — pick Faisalabad, let the live NASA data load, and walk judges through the "your future vs twin today" comparison bars. The explainability is the differentiator.
2. **Upload a leaf photo on `/disease`** — the phone-camera flow (`capture="environment"`) always gets a reaction; point at the green/yellow/brown bars as "explainable AI".
3. **Show `/water` second** — live rainfall next to the AQUORA hook tells the "we have a real satellite pipeline to plug in" story.
4. **Say the honesty line out loud:** "Everything badged green is live NASA data; everything amber is clearly-marked demo." Judges remember integrity.
5. **If the venue Wi-Fi dies:** pages degrade gracefully — twin falls back to a badged representative climatology, water/alerts keep demo panels. Rehearse this once.

## Blockers / trade-offs (coordinator's notes)

- **No trained disease model.** Training one was out of scope for the sprint; the demo classifier does real image analysis but must never be presented as a diagnosis (it isn't, anywhere in the UI).
- **Twin-region climatology is representative**, not fetched live per region (12 extra API calls per match would be slow and flaky on stage). The *user's* climatology is always live.
- **No new npm dependencies** — everything is hand-rolled (SVG sparklines, CSS) to keep `npm install`/`npm run build` fast and reliable on any machine.
- **Not deployed** — run locally or deploy to Vercel/Netlify with one click; no secrets required.
