export type CategoryId = "food" | "plastic" | "clothing";

export type Freq5 = "always" | "often" | "sometimes" | "rarely" | "never";
export type ReuseFreq = Freq5 | "na";

export type LeftoverMode = "eaten" | "shared" | "composted" | "mixed" | "binned";
export type DisposalMode = "handover" | "segregate" | "reuse_then_bin" | "general" | "unsure";
export type CollectionMode = "separate" | "mixed" | "private" | "none" | "unsure";
export type EndOfUse = "donate" | "upcycle" | "store" | "bin" | "na";

export const PLASTIC_ITEMS = ["waterBottles", "carryBags", "cupsPlates", "foodPackaging", "beverages", "cutlery"] as const;
export type PlasticItem = (typeof PLASTIC_ITEMS)[number];

export const REUSABLE_KINDS = ["bottle", "bag", "container", "cup", "cutlery"] as const;
export type ReusableKind = (typeof REUSABLE_KINDS)[number];

/**
 * Normalised inputs to the score engine. `null` always means "unknown"
 * (skipped or "Not sure"), never zero.
 */
export interface ScoreInputs {
  householdSize: number | null;
  /** Household food thrown away in a typical week, grams. */
  foodWasteHouseholdG: number | null;
  /** Times per week edible food is thrown away. */
  avoidableWastePerWeek: number | null;
  leftovers: LeftoverMode | null;
  planning: Freq5 | null;
  /** Single-use items the person used in a week, per item type. */
  plastic: Record<PlasticItem, number | null>;
  reusables: Record<ReusableKind, ReuseFreq | null>;
  disposal: DisposalMode | null;
  /** Context only: never scored, used to avoid blaming people for infrastructure. */
  collection: CollectionMode | null;
  /** Brand-new garments acquired in the rolling 90 days. */
  clothesNew90: number | null;
  /** Second-hand garments acquired in the rolling 90 days. */
  clothesSecondhand90: number | null;
  repair: Freq5 | null;
  endOfUse: EndOfUse | null;
}

export interface IndicatorResult {
  id: string;
  category: CategoryId;
  label: string;
  /** Nominal weight within the category, 0-1. */
  weight: number;
  /** 0-100, or null when unanswered / not applicable. */
  score: number | null;
  /** Weight after redistributing missing indicators, 0-1. */
  effectiveWeight: number;
  /** Points this indicator adds to the category score. */
  points: number | null;
  /** Human-readable value, e.g. "375 g per person per week". */
  value: string;
  status: "scored" | "missing" | "not_applicable" | "partial";
  note?: string;
}

export interface CategoryResult {
  id: CategoryId;
  /** Integer 0-100, or null when less than half the category was answered. */
  score: number | null;
  exact: number | null;
  /** Share of nominal weight that was answered or not applicable, 0-1. */
  coverage: number;
  complete: boolean;
  indicators: IndicatorResult[];
}

export interface ScoreResult {
  algorithmVersion: string;
  overall: number | null;
  complete: boolean;
  /** Categories that could not be scored. */
  missingCategories: CategoryId[];
  categories: Record<CategoryId, CategoryResult>;
}
