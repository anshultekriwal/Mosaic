import {
  PLASTIC_ITEMS,
  REUSABLE_KINDS,
  type CategoryId,
  type CategoryResult,
  type Freq5,
  type IndicatorResult,
  type ScoreInputs,
  type ScoreResult,
} from "./types";

/**
 * ECHO score engine. Pure and deterministic: the same inputs always give the
 * same result. Every constant here is a provisional prototype assumption, not
 * a validated environmental coefficient (see /methodology).
 *
 * Bump ALGORITHM_VERSION whenever any constant or rule changes. Stored score
 * records keep the version they were calculated with and are never rescored.
 */
export const ALGORITHM_VERSION = "echo-score-0.1.0";

export const CATEGORY_WEIGHTS: Record<CategoryId, number> = { food: 0.35, plastic: 0.35, clothing: 0.3 };

/** A category needs at least this share of its weight answered to be scored. */
export const MIN_CATEGORY_COVERAGE = 0.5;

export const SCALES = {
  /** g per person per week: 0 g → 100, ≥ 1,000 g → 0. */
  foodWasteMaxG: 1000,
  /** Incidents of throwing away edible food per week: 0 → 100, ≥ 7 → 0. */
  avoidableMaxPerWeek: 7,
  /** Single-use plastic items per week: 0 → 100, ≥ 20 → 0. */
  plasticMaxItems: 20,
  /** Brand-new garments per rolling 90 days: 0 → 100, ≥ 12 → 0. */
  clothesMax90: 12,
  /** Second-hand share of garments acquired that earns full marks. */
  secondhandFullShare: 0.5,
} as const;

export const FREQ_SCORE: Record<Freq5, number> = { always: 100, often: 75, sometimes: 50, rarely: 25, never: 0 };

export const LEFTOVER_SCORE = { eaten: 100, shared: 100, composted: 75, mixed: 40, binned: 0 } as const;

/** Personal practice only. Local collection is recorded separately and never scored. */
export const DISPOSAL_SCORE = { handover: 100, segregate: 85, reuse_then_bin: 50, general: 15, unsure: 25 } as const;

export const END_OF_USE_SCORE = { donate: 100, upcycle: 100, store: 50, bin: 0 } as const;

export const INDICATOR_WEIGHTS = {
  food: { foodWaste: 0.45, avoidable: 0.2, leftovers: 0.2, planning: 0.15 },
  plastic: { singleUse: 0.55, reusables: 0.25, disposal: 0.2 },
  clothing: { newItems: 0.5, repair: 0.25, endOfUse: 0.15, secondhand: 0.1 },
} as const;

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const linear = (value: number, max: number) => clamp(100 * (1 - Math.min(value, max) / max));

/** Half-up rounding that is robust to binary floating point (73.4999999 → 74 when it is really 73.5). */
export function roundScore(v: number): number {
  return Math.floor(v + 0.5 + 1e-9);
}

type Draft = Omit<IndicatorResult, "effectiveWeight" | "points">;

export function perPersonFoodWaste(inputs: Pick<ScoreInputs, "foodWasteHouseholdG" | "householdSize">): number | null {
  if (inputs.foodWasteHouseholdG == null) return null;
  const size = inputs.householdSize && inputs.householdSize > 0 ? inputs.householdSize : 1;
  return inputs.foodWasteHouseholdG / size;
}

export interface PlasticTotal {
  total: number | null;
  known: number;
  unknown: number;
}

/** Sum of single-use items. Needs at least 4 of the 6 item types answered. */
export function plasticTotal(plastic: ScoreInputs["plastic"]): PlasticTotal {
  let total = 0;
  let known = 0;
  for (const k of PLASTIC_ITEMS) {
    const v = plastic[k];
    if (v != null) {
      total += Math.max(0, v);
      known++;
    }
  }
  return { total: known >= 4 ? total : null, known, unknown: PLASTIC_ITEMS.length - known };
}

function foodIndicators(i: ScoreInputs): Draft[] {
  const w = INDICATOR_WEIGHTS.food;
  const pp = perPersonFoodWaste(i);
  return [
    {
      id: "foodWaste",
      category: "food",
      label: "Food thrown away per person",
      weight: w.foodWaste,
      score: pp == null ? null : linear(pp, SCALES.foodWasteMaxG),
      value: pp == null ? "Not answered" : `${Math.round(pp)} g per person per week`,
      status: pp == null ? "missing" : "scored",
      note:
        pp != null && i.householdSize && i.householdSize > 1
          ? `Household total of ${Math.round(i.foodWasteHouseholdG ?? 0)} g shared across ${i.householdSize} people.`
          : undefined,
    },
    {
      id: "avoidable",
      category: "food",
      label: "How often edible food is thrown away",
      weight: w.avoidable,
      score: i.avoidableWastePerWeek == null ? null : linear(i.avoidableWastePerWeek, SCALES.avoidableMaxPerWeek),
      value: i.avoidableWastePerWeek == null ? "Not answered" : `About ${fmt(i.avoidableWastePerWeek)} times a week`,
      status: i.avoidableWastePerWeek == null ? "missing" : "scored",
    },
    {
      id: "leftovers",
      category: "food",
      label: "What happens to leftovers",
      weight: w.leftovers,
      score: i.leftovers == null ? null : LEFTOVER_SCORE[i.leftovers],
      value: i.leftovers == null ? "Not answered" : LEFTOVER_LABEL[i.leftovers],
      status: i.leftovers == null ? "missing" : "scored",
    },
    {
      id: "planning",
      category: "food",
      label: "Meal planning and using food up",
      weight: w.planning,
      score: i.planning == null ? null : FREQ_SCORE[i.planning],
      value: i.planning == null ? "Not answered" : FREQ_LABEL[i.planning],
      status: i.planning == null ? "missing" : "scored",
    },
  ];
}

function plasticIndicators(i: ScoreInputs): Draft[] {
  const w = INDICATOR_WEIGHTS.plastic;
  const pt = plasticTotal(i.plastic);

  const reuse = REUSABLE_KINDS.map((k) => i.reusables[k]).filter((v) => v != null);
  const applicable = reuse.filter((v) => v !== "na") as Freq5[];
  const allNa = reuse.length > 0 && applicable.length === 0;
  const reuseScore = applicable.length ? applicable.reduce((s, v) => s + FREQ_SCORE[v], 0) / applicable.length : null;

  return [
    {
      id: "singleUse",
      category: "plastic",
      label: "Single-use plastic items per week",
      weight: w.singleUse,
      score: pt.total == null ? null : linear(pt.total, SCALES.plasticMaxItems),
      value: pt.total == null ? "Not enough answers" : `${pt.total} items per week`,
      status: pt.total == null ? "missing" : pt.unknown > 0 ? "partial" : "scored",
      note: pt.total != null && pt.unknown > 0 ? `${pt.unknown} item type(s) marked "Not sure", so this may be an underestimate.` : undefined,
    },
    {
      id: "reusables",
      category: "plastic",
      label: "Using reusables when the chance comes up",
      weight: w.reusables,
      score: reuseScore,
      value: allNa ? "No applicable situations" : reuseScore == null ? "Not answered" : `${applicable.length} situation(s) considered`,
      status: allNa ? "not_applicable" : reuseScore == null ? "missing" : "scored",
    },
    {
      id: "disposal",
      category: "plastic",
      label: "Segregation and disposal",
      weight: w.disposal,
      score: i.disposal == null ? null : DISPOSAL_SCORE[i.disposal],
      value: i.disposal == null ? "Not answered" : DISPOSAL_LABEL[i.disposal],
      status: i.disposal == null ? "missing" : "scored",
      note:
        i.collection === "mixed" && (i.disposal === "segregate" || i.disposal === "handover")
          ? "You segregate even though collection mixes waste. Your score reflects your effort, not the collection system."
          : undefined,
    },
  ];
}

function clothingIndicators(i: ScoreInputs): Draft[] {
  const w = INDICATOR_WEIGHTS.clothing;
  const acquired = i.clothesNew90 != null && i.clothesSecondhand90 != null ? i.clothesNew90 + i.clothesSecondhand90 : null;
  const noneAcquired = acquired === 0;
  const share = acquired && acquired > 0 ? (i.clothesSecondhand90 ?? 0) / acquired : null;

  return [
    {
      id: "newItems",
      category: "clothing",
      label: "New garments in the last 90 days",
      weight: w.newItems,
      score: i.clothesNew90 == null ? null : linear(i.clothesNew90, SCALES.clothesMax90),
      value: i.clothesNew90 == null ? "Not answered" : Number.isInteger(i.clothesNew90) ? `${i.clothesNew90} new item${i.clothesNew90 === 1 ? "" : "s"}` : `About ${Math.round(i.clothesNew90)} new items (estimated)`,
      status: i.clothesNew90 == null ? "missing" : "scored",
    },
    {
      id: "repair",
      category: "clothing",
      label: "Repairing and rewearing",
      weight: w.repair,
      score: i.repair == null ? null : FREQ_SCORE[i.repair],
      value: i.repair == null ? "Not answered" : FREQ_LABEL[i.repair],
      status: i.repair == null ? "missing" : "scored",
    },
    {
      id: "endOfUse",
      category: "clothing",
      label: "What happens to clothes you stop wearing",
      weight: w.endOfUse,
      score: i.endOfUse == null || i.endOfUse === "na" ? null : END_OF_USE_SCORE[i.endOfUse],
      value: i.endOfUse == null ? "Not answered" : END_OF_USE_LABEL[i.endOfUse],
      status: i.endOfUse == null ? "missing" : i.endOfUse === "na" ? "not_applicable" : "scored",
    },
    {
      id: "secondhand",
      category: "clothing",
      label: "Second-hand share of what you acquired",
      weight: w.secondhand,
      score: share == null ? null : clamp((share / SCALES.secondhandFullShare) * 100),
      value: noneAcquired
        ? "No clothing acquired, nothing to count"
        : share == null
          ? "Not answered"
          : `${Math.round(share * 100)}% second-hand`,
      status: noneAcquired ? "not_applicable" : share == null ? "missing" : "scored",
    },
  ];
}

/**
 * Combine indicators. Missing indicators do not count as zero: their weight is
 * shared among the answered ones. Not-applicable indicators (e.g. second-hand
 * share when nothing was bought) count towards coverage, so nobody is
 * penalised for not buying.
 */
function combine(id: CategoryId, drafts: Draft[]): CategoryResult {
  const scoredWeight = drafts.filter((d) => d.score != null).reduce((s, d) => s + d.weight, 0);
  const naWeight = drafts.filter((d) => d.status === "not_applicable").reduce((s, d) => s + d.weight, 0);
  const coverage = Math.min(1, scoredWeight + naWeight);
  const missing = drafts.some((d) => d.status === "missing");

  const indicators: IndicatorResult[] = drafts.map((d) => {
    const effectiveWeight = d.score != null && scoredWeight > 0 ? d.weight / scoredWeight : 0;
    return { ...d, effectiveWeight, points: d.score != null ? d.score * effectiveWeight : null };
  });

  const exact = coverage >= MIN_CATEGORY_COVERAGE && scoredWeight > 0 ? indicators.reduce((s, d) => s + (d.points ?? 0), 0) : null;

  return {
    id,
    score: exact == null ? null : roundScore(exact),
    exact,
    coverage,
    complete: !missing && exact != null,
    indicators,
  };
}

/** Overall = 0.35 × Food + 0.35 × Plastic + 0.30 × Clothing, from the rounded category scores. */
export function overallFromCategories(scores: Partial<Record<CategoryId, number | null>>): number | null {
  let sum = 0;
  let weight = 0;
  for (const c of Object.keys(CATEGORY_WEIGHTS) as CategoryId[]) {
    const s = scores[c];
    if (s != null) {
      // Integer maths in hundredths keeps 0.35 × 76 + … exact.
      sum += Math.round(CATEGORY_WEIGHTS[c] * 100) * s;
      weight += Math.round(CATEGORY_WEIGHTS[c] * 100);
    }
  }
  if (weight === 0) return null;
  return roundScore(sum / weight);
}

export function calculateScore(inputs: ScoreInputs): ScoreResult {
  const categories: Record<CategoryId, CategoryResult> = {
    food: combine("food", foodIndicators(inputs)),
    plastic: combine("plastic", plasticIndicators(inputs)),
    clothing: combine("clothing", clothingIndicators(inputs)),
  };
  const missingCategories = (Object.keys(categories) as CategoryId[]).filter((c) => categories[c].score == null);
  const overall = overallFromCategories({
    food: categories.food.score,
    plastic: categories.plastic.score,
    clothing: categories.clothing.score,
  });
  return {
    algorithmVersion: ALGORITHM_VERSION,
    overall,
    complete: missingCategories.length === 0 && Object.values(categories).every((c) => c.complete),
    missingCategories,
    categories,
  };
}

export const MILESTONES = [
  { min: 0, max: 39, label: "Starting Point" },
  { min: 40, max: 59, label: "Building Awareness" },
  { min: 60, max: 69, label: "Making Progress" },
  { min: 70, max: 84, label: "Conscious Choices" },
  { min: 85, max: 100, label: "Strong Habits" },
] as const;

export const INITIAL_MILESTONE = 70;
export const STRETCH_MILESTONE = 85;

export function milestoneFor(score: number) {
  return MILESTONES.find((m) => score >= m.min && score <= m.max) ?? MILESTONES[0];
}

export function nextMilestone(score: number) {
  return MILESTONES.find((m) => m.min > score) ?? null;
}

export function emptyInputs(): ScoreInputs {
  return {
    householdSize: null,
    foodWasteHouseholdG: null,
    avoidableWastePerWeek: null,
    leftovers: null,
    planning: null,
    plastic: { waterBottles: null, carryBags: null, cupsPlates: null, foodPackaging: null, beverages: null, cutlery: null },
    reusables: { bottle: null, bag: null, container: null, cup: null, cutlery: null },
    disposal: null,
    collection: null,
    clothesNew90: null,
    clothesSecondhand90: null,
    repair: null,
    endOfUse: null,
  };
}

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export const FREQ_LABEL: Record<Freq5, string> = {
  always: "Always",
  often: "Often",
  sometimes: "Sometimes",
  rarely: "Rarely",
  never: "Never",
};
export const LEFTOVER_LABEL: Record<keyof typeof LEFTOVER_SCORE, string> = {
  eaten: "Eaten later",
  shared: "Shared or given away",
  composted: "Composted or fed to animals",
  mixed: "Some kept, some thrown",
  binned: "Usually thrown away",
};
export const DISPOSAL_LABEL: Record<keyof typeof DISPOSAL_SCORE, string> = {
  handover: "Segregated and handed to a collector or recycler",
  segregate: "Segregated at home",
  reuse_then_bin: "Reused, then put in general waste",
  general: "Put in general household waste",
  unsure: "Not sure where it goes",
};
export const END_OF_USE_LABEL: Record<"donate" | "upcycle" | "store" | "bin" | "na", string> = {
  donate: "Donated, passed on or resold",
  upcycle: "Repurposed or upcycled",
  store: "Kept in storage, unused",
  bin: "Thrown away",
  na: "Haven't let go of any yet",
};
