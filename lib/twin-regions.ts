/**
 * TWIN_REGIONS — the candidate pool of farming regions the Climate-Twin
 * matcher can pair a user's location with.
 *
 * NOTE: the `annualTempC`, `annualPrecipMm` and `tempAmplitudeC` values below
 * are REPRESENTATIVE, not live observations. They are plausible long-term
 * averages used so the matching demo works deterministically offline. Live
 * user-side data always comes from the NASA POWER API at runtime.
 */

export interface TwinRotation {
  name: string;
  crops: string[];
  why: string;
  /** Illustrative demo data for the /compare view — not field advice. */
  benefits?: string[];
  gaps?: string[];
  risks?: string[];
  /** 0-based months (0 = Jan) with no crop cover, illustrative. */
  bareMonths?: number[];
  /** Illustrative 1–5 ratings used only for the explainable priority score. */
  scores?: { water: number; income: number; soil: number };
}

export interface TwinRegion {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  /** Representative mean annual temperature (°C). */
  annualTempC: number;
  /** Representative total annual precipitation (mm). */
  annualPrecipMm: number;
  /** Representative difference between warmest and coldest monthly means (°C). */
  tempAmplitudeC: number;
  description: string;
  rotations: TwinRotation[];
}

export const TWIN_REGIONS: TwinRegion[] = [
  {
    id: "faisalabad",
    name: "Faisalabad",
    country: "Pakistan",
    lat: 31.45,
    lon: 73.13,
    annualTempC: 24.5,
    annualPrecipMm: 400,
    tempAmplitudeC: 22,
    description:
      "Punjab's irrigated plains — hot semi-arid summers, mild winters, and canal-irrigated wheat–cotton systems that thrive on groundwater plus monsoon tail-ends.",
    rotations: [
      {
        name: "Wheat–Cotton Relay",
        crops: ["Wheat", "Cotton", "Fodder Maize"],
        why: "Fits the twin's dry shoulder seasons: rabi wheat uses winter moisture while kharif cotton rides the hot, dry pre-monsoon with controlled irrigation.",
        benefits: [
          "Year-round cover via the relay — little bare ground",
          "Cotton income plus wheat food security in one cycle",
          "Fodder maize supports livestock",
        ],
        gaps: [
          "No legume year — soil nitrogen is not rebuilt by a legume",
          "Cotton is thirsty in the hot, dry pre-monsoon",
        ],
        risks: [
          "Drought and aquifer draw under cotton irrigation",
          "Cotton pest pressure and market-price swings",
        ],
        bareMonths: [],
        scores: { water: 3, income: 4, soil: 2 },
      },
      {
        name: "Sugarcane + Intercrop",
        crops: ["Sugarcane", "Mung Bean", "Berseem"],
        why: "Deep-rooted cane tolerates the twin's high evaporative demand; legume intercrops fix nitrogen where rainfall is unreliable.",
      },
    ],
  },
  {
    id: "ludhiana",
    name: "Ludhiana",
    country: "India",
    lat: 30.9,
    lon: 75.85,
    annualTempC: 24.2,
    annualPrecipMm: 700,
    tempAmplitudeC: 22,
    description:
      "Punjab's rice–wheat heartland — intense summer monsoon followed by a cool, dry winter; one of the world's most productive cereal belts, now facing aquifer stress.",
    rotations: [
      {
        name: "Rice–Wheat–Green Manure",
        crops: ["Rice", "Wheat", "Dhaincha"],
        why: "The twin's monsoon pulse fills paddies while the dry winter suits wheat; green manure rebuilds soil depleted by the double-cereal grind.",
        benefits: [
          "Green manure (dhaincha) rebuilds soil after double cereal",
          "Monsoon pulse fills paddies; winter wheat retained",
        ],
        gaps: [
          "Highest water draw of the three worked rotations",
          "Paddy waterlogging is not solved by this rotation",
        ],
        risks: [
          "Groundwater depletion under rice",
          "Flood and monsoon-variability exposure",
        ],
        bareMonths: [],
        scores: { water: 2, income: 3, soil: 5 },
      },
      {
        name: "Maize–Wheat Diversification",
        crops: ["Maize", "Wheat", "Mustard"],
        why: "Short-duration maize replaces rice where groundwater is thin — a proven Punjab shift that keeps the twin's winter wheat untouched.",
        benefits: [
          "Short-duration maize uses less water than rice",
          "Winter wheat untouched; mustard adds oilseed income",
        ],
        gaps: [
          "May shoulder season with no crop cover",
          "No green-manure year",
        ],
        risks: [
          "Maize heat sensitivity",
          "Maize market vs cotton income",
        ],
        bareMonths: [4],
        scores: { water: 4, income: 3, soil: 3 },
      },
    ],
  },
  {
    id: "fresno",
    name: "Fresno",
    country: "United States",
    lat: 36.74,
    lon: -119.79,
    annualTempC: 18.3,
    annualPrecipMm: 280,
    tempAmplitudeC: 21,
    description:
      "California's Central Valley — Mediterranean climate with bone-dry summers and winter rain; the world capital of high-value irrigated horticulture and drip technology.",
    rotations: [
      {
        name: "Almond Cover-Crop System",
        crops: ["Almond", "Cover Crop Mix", "Sudan Grass"],
        why: "Tree crops amortise the twin's dry summer over decades; inter-row covers cut evaporation exactly when rainfall is zero.",
      },
      {
        name: "Winter Vegetable / Summer Fallow",
        crops: ["Broccoli", "Lettuce", "Grain Sorghum"],
        why: "Fast winter vegetables harvest the twin's rainy season; drought-tolerant sorghum bridges the rainless summer.",
      },
    ],
  },
  {
    id: "rosario",
    name: "Rosario",
    country: "Argentina",
    lat: -32.95,
    lon: -60.65,
    annualTempC: 17.5,
    annualPrecipMm: 1100,
    tempAmplitudeC: 14,
    description:
      "The Pampas core — humid subtropical, rain spread across the year, deep loess soils; the engine of Argentine soybean, maize and wheat exports.",
    rotations: [
      {
        name: "Soybean–Wheat Double Crop",
        crops: ["Soybean", "Wheat", "Barley"],
        why: "The twin's even rainfall lets a summer soybean catch the tail of winter wheat — two harvests a year on deep soils.",
      },
      {
        name: "Maize–Soybean Rotation",
        crops: ["Maize", "Soybean", "Oat Cover"],
        why: "Summer grains ride the warm-season rain peak while oat covers hold moisture through the twin's mild winter.",
      },
    ],
  },
  {
    id: "griffith",
    name: "Griffith",
    country: "Australia",
    lat: -34.28,
    lon: 146.05,
    annualTempC: 17.0,
    annualPrecipMm: 400,
    tempAmplitudeC: 18,
    description:
      "Riverina irrigation country — hot dry summers, cool wet winters, entirely irrigation-dependent; home to Australia's rice, wine and citrus industries.",
    rotations: [
      {
        name: "Rice–Winter Cereal",
        crops: ["Rice", "Wheat", "Canola"],
        why: "Flooded rice exploits the twin's summer heat with stored water; winter cereals use the cool-season rain directly.",
      },
      {
        name: "Citrus + Permanent Pasture",
        crops: ["Citrus", "Lucerne", "Annual Pasture"],
        why: "Permanent tree crops hedge the twin's drought years while irrigated pasture keeps the soil covered between hot spells.",
      },
    ],
  },
  {
    id: "shijiazhuang",
    name: "Shijiazhuang",
    country: "China",
    lat: 38.04,
    lon: 114.51,
    annualTempC: 13.5,
    annualPrecipMm: 530,
    tempAmplitudeC: 28,
    description:
      "North China Plain — monsoon continental with blazing wet summers and cold dry winters; the wheat–maize double-crop that feeds northern China.",
    rotations: [
      {
        name: "Winter Wheat–Summer Maize",
        crops: ["Winter Wheat", "Summer Maize", "Sweet Potato"],
        why: "The twin's sharp seasonality is an asset: wheat sleeps through the cold winter, maize explodes in the warm wet summer.",
      },
      {
        name: "Peanut–Wheat Rotation",
        crops: ["Peanut", "Winter Wheat", "Sesame"],
        why: "Oilseeds in the twin's warm rainy window add income while legumes rest soil tired of cereal-on-cereal.",
      },
    ],
  },
  {
    id: "minya",
    name: "Minya",
    country: "Egypt",
    lat: 28.11,
    lon: 30.75,
    annualTempC: 22.5,
    annualPrecipMm: 10,
    tempAmplitudeC: 18,
    description:
      "Upper Egypt's Nile valley — virtually rainless, hot, fully irrigation-dependent; a 7,000-year laboratory for growing food with almost zero rainfall.",
    rotations: [
      {
        name: "Sugarcane–Wheat Perennial Cycle",
        crops: ["Sugarcane", "Wheat", "Clover"],
        why: "In the twin's rainless heat, flood-irrigated cane outyields almost anything; clover fallows fix nitrogen without chemical inputs.",
      },
      {
        name: "Date Palm + Understorey",
        crops: ["Date Palm", "Faba Bean", "Onion"],
        why: "Palm shade cuts the twin's brutal evaporation so understorey vegetables and legumes thrive in its cool season.",
      },
    ],
  },
  {
    id: "segou",
    name: "Ségou",
    country: "Mali",
    lat: 13.43,
    lon: -6.27,
    annualTempC: 28.5,
    annualPrecipMm: 650,
    tempAmplitudeC: 9,
    description:
      "The Niger's inland delta — single intense rainy season, hot year-round; Sahelian smallholders who specialise in dryland sorghum, millet and rice.",
    rotations: [
      {
        name: "Sorghum–Cowpea Intercrop",
        crops: ["Sorghum", "Cowpea", "Groundnut"],
        why: "Built for the twin's single rain pulse: deep-rooted sorghum plus nitrogen-fixing legumes stretch every millimetre.",
      },
      {
        name: "Rice–Dry Season Vegetable",
        crops: ["Irrigated Rice", "Onion", "Sweet Pepper"],
        why: "Recession rice harvests the flood peak; dry-season vegetables use residual moisture when the twin's rains stop.",
      },
    ],
  },
  {
    id: "rio-verde",
    name: "Rio Verde",
    country: "Brazil",
    lat: -17.79,
    lon: -50.93,
    annualTempC: 23.0,
    annualPrecipMm: 1600,
    tempAmplitudeC: 5,
    description:
      "Cerrado frontier — hot, humid, one intense wet season on acidic savanna soils; the frontier that turned Brazil into an agricultural superpower.",
    rotations: [
      {
        name: "Soybean–Maize Safrinha",
        crops: ["Soybean", "Second-Crop Maize", "Brachiaria"],
        why: "The twin's long wet season supports a full soybean crop plus a second maize crop — the famous safrinha double harvest.",
      },
      {
        name: "Pasture–Crop Integration",
        crops: ["Brachiaria Pasture", "Soybean", "Sorghum"],
        why: "Rotating pasture into cropping rebuilds the twin's fragile soils; sorghum closes the dry season gap without irrigation.",
      },
    ],
  },
  {
    id: "seville",
    name: "Seville",
    country: "Spain",
    lat: 37.39,
    lon: -5.99,
    annualTempC: 19.0,
    annualPrecipMm: 530,
    tempAmplitudeC: 17,
    description:
      "Guadalquivir valley — scorching dry summers, mild wet winters; the Mediterranean playbook of olive groves, winter cereals and irrigated summer fruit.",
    rotations: [
      {
        name: "Olive–Winter Cereal Alley",
        crops: ["Olive", "Durum Wheat", "Vetch"],
        why: "Olive alleys harvest the twin's dry-summer solar bounty while winter cereals catch every drop of cool-season rain.",
      },
      {
        name: "Sunflower–Wheat Rotation",
        crops: ["Sunflower", "Bread Wheat", "Chickpea"],
        why: "Deep-taprooted sunflower drinks the twin's winter-stored moisture; chickpea breaks disease cycles before wheat returns.",
      },
    ],
  },
  {
    id: "tashkent",
    name: "Tashkent",
    country: "Uzbekistan",
    lat: 41.31,
    lon: 69.24,
    annualTempC: 14.5,
    annualPrecipMm: 420,
    tempAmplitudeC: 27,
    description:
      "Chirchiq oasis — continental extremes with winter rain and hot dry summers; Central Asia's cotton–wheat tradition now diversifying under water stress.",
    rotations: [
      {
        name: "Cotton–Wheat–Lucerne Cycle",
        crops: ["Cotton", "Winter Wheat", "Lucerne"],
        why: "The twin's winter rain feeds wheat while irrigation covers cotton's dry summer; lucerne breaks the cotton cycle and feeds livestock.",
      },
      {
        name: "Melon–Vegetable Intensive",
        crops: ["Melon", "Tomato", "Mung Bean"],
        why: "High-value warm-season crops exploit the twin's long hot dry season under drip, with legumes restoring soil between cycles.",
      },
    ],
  },
  {
    id: "konya",
    name: "Konya",
    country: "Türkiye",
    lat: 37.87,
    lon: 32.48,
    annualTempC: 11.5,
    annualPrecipMm: 320,
    tempAmplitudeC: 25,
    description:
      "Central Anatolian plateau — cold winters, hot dry summers, steppe rainfall; Türkiye's breadbasket of rainfed wheat and expanding irrigated sugar beet.",
    rotations: [
      {
        name: "Wheat–Fallow–Chickpea",
        crops: ["Bread Wheat", "Chickpea", "Fallow"],
        why: "The twin's marginal rainfall demands a fallow year; chickpea fills it with income and nitrogen instead of bare soil.",
      },
      {
        name: "Sugar Beet–Wheat Rotation",
        crops: ["Sugar Beet", "Durum Wheat", "Sunflower"],
        why: "Where irrigation reaches, deep-rooted beet mines the twin's summer heat; cereals and sunflower close the rotation on stored moisture.",
      },
    ],
  },
];
