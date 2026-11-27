import type {
  CollectionMode,
  DisposalMode,
  EndOfUse,
  Freq5,
  LeftoverMode,
  PlasticItem,
  ReusableKind,
  ReuseFreq,
  ScoreInputs,
  ScoreResult,
} from "../scoring/types";
import type { WeekKey } from "../periods";

export type DietFreq = "daily" | "3_5_week" | "1_2_week" | "2_3_month" | "rarely";
export type WasteFreq = "almost_never" | "1_2_week" | "3_4_week" | "daily";
export type KeepYears = "lt1" | "1_2" | "3_5" | "5plus";
export type Barrier = "convenience" | "cost" | "infrastructure" | "alternatives" | "household" | "information" | "none";

/**
 * Raw questionnaire answers. `undefined` = not reached yet, `null` = "Not sure".
 * Both become `null` (unknown) in the score inputs; neither counts as zero.
 */
export interface Answers {
  vegFreq?: DietFreq | null;
  nonVegFreq?: DietFreq | null;
  mealsOut?: number | null;
  deliveries?: number | null;
  processed?: DietFreq | null;
  foodWasteG?: number | null;
  wasteFreq?: WasteFreq | null;
  leftovers?: LeftoverMode | null;
  planning?: Freq5 | null;
  plastic?: Partial<Record<PlasticItem, number | null>>;
  reusables?: Partial<Record<ReusableKind, ReuseFreq | null>>;
  disposal?: DisposalMode | null;
  collection?: CollectionMode | null;
  clothesNew90?: number | null;
  clothesSecondhand90?: number | null;
  essentialCount?: number | null;
  fastFashion?: Freq5 | null;
  repair?: Freq5 | null;
  endOfUse?: EndOfUse | null;
  keepYears?: KeepYears | null;
  barriers?: Barrier[];
}

export type AgeGroup = "15_17" | "18_24" | "25_34" | "35_44" | "45_plus";
export type Setting = "urban" | "semi_urban" | "rural";
export type Decider = "me" | "shared" | "someone_else" | "depends";

export interface Profile {
  nickname: string;
  ageGroup: AgeGroup | null;
  city: string;
  locality: string;
  setting: Setting | null;
  householdSize: number;
  decider: Decider | null;
  weeklyReminder: boolean;
}

export interface Assessment {
  answers: Answers;
  step: number;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
}

/** What a person reports for one specific week. Counts are for that week only. */
export interface WeeklyQuantities {
  foodWasteHouseholdG: number | null;
  avoidableCount: number | null;
  plastic: Record<PlasticItem, number | null>;
  clothesNew: number | null;
  clothesSecondhand: number | null;
  repairs: number | null;
}

/** Habits that change slowly; carried forward from the last record and editable at check-in. */
export interface Habits {
  leftovers: LeftoverMode | null;
  planning: Freq5 | null;
  reusables: Record<ReusableKind, ReuseFreq | null>;
  disposal: DisposalMode | null;
  collection: CollectionMode | null;
  repair: Freq5 | null;
  endOfUse: EndOfUse | null;
}

export interface ScoreRecord {
  id: string;
  week: WeekKey;
  createdAt: string;
  source: "baseline" | "checkin";
  /** Null for the baseline: it describes a typical week, not a specific one. */
  weekly: WeeklyQuantities | null;
  habits: Habits;
  inputs: ScoreInputs;
  result: ScoreResult;
}

export type EventKind =
  | "food_binned"
  | "takeaway"
  | "plastic_used"
  | "plastic_avoided"
  | "clothing_new"
  | "clothing_secondhand"
  | "clothing_repaired";

export interface LogEvent {
  id: string;
  ts: string;
  week: WeekKey;
  kind: EventKind;
  /** Plastic item type for plastic events. */
  item?: PlasticItem;
  /** Grams for food_binned, count otherwise. */
  qty: number;
}

export type GoalMetric =
  | "foodWastePerPersonG"
  | "avoidableCount"
  | "singleUseItems"
  | "waterBottles"
  | "carryBags"
  | "foodPackaging"
  | "clothesNew"
  | "overallScore"
  | "foodScore"
  | "plasticScore"
  | "clothingScore";

export interface Goal {
  id: string;
  createdAt: string;
  /** First week that counts towards the goal. */
  startWeek: WeekKey;
  title: string;
  metric: GoalMetric;
  comparator: "lte" | "gte";
  target: number;
  /** Consecutive qualifying weekly check-ins needed. */
  weeks: number;
  source: "recommendation" | "scenario" | "custom";
  archived: boolean;
}

export interface AppState {
  schemaVersion: 1;
  mode: "guest" | "demo" | "account";
  createdAt: string;
  profile: Profile | null;
  consent: { community: boolean };
  assessment: Assessment | null;
  records: ScoreRecord[];
  events: LogEvent[];
  goals: Goal[];
  /** Educational cards the person opened, by id. */
  learned: string[];
}
