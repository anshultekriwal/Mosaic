import { perPersonFoodWaste, plasticTotal } from "./scoring/engine";
import { addWeeks, compareWeeks, type WeekKey } from "./periods";
import { weeklySeries } from "./history";
import type { Goal, GoalMetric, ScoreRecord } from "./state/types";

export const METRIC_META: Record<GoalMetric, { label: string; unit: string; better: "lower" | "higher" }> = {
  foodWastePerPersonG: { label: "Food thrown away per person", unit: "g / week", better: "lower" },
  avoidableCount: { label: "Times edible food was thrown away", unit: "times / week", better: "lower" },
  singleUseItems: { label: "Single-use plastic items", unit: "items / week", better: "lower" },
  waterBottles: { label: "Single-use water bottles", unit: "bottles / week", better: "lower" },
  carryBags: { label: "Plastic carry bags", unit: "bags / week", better: "lower" },
  foodPackaging: { label: "Takeaway containers and food packaging", unit: "items / week", better: "lower" },
  clothesNew: { label: "New garments bought", unit: "items / week", better: "lower" },
  overallScore: { label: "Overall ECHO Score", unit: "/ 100", better: "higher" },
  foodScore: { label: "Food score", unit: "/ 100", better: "higher" },
  plasticScore: { label: "Plastic score", unit: "/ 100", better: "higher" },
  clothingScore: { label: "Clothing score", unit: "/ 100", better: "higher" },
};

export function metricValue(r: ScoreRecord, m: GoalMetric): number | null {
  switch (m) {
    case "foodWastePerPersonG": {
      const v = perPersonFoodWaste(r.inputs);
      return v == null ? null : Math.round(v);
    }
    case "avoidableCount":
      return r.inputs.avoidableWastePerWeek;
    case "singleUseItems":
      return plasticTotal(r.inputs.plastic).total;
    case "waterBottles":
    case "carryBags":
    case "foodPackaging":
      return r.inputs.plastic[m];
    case "clothesNew":
      return r.weekly?.clothesNew ?? null;
    case "overallScore":
      return r.result.overall;
    case "foodScore":
      return r.result.categories.food.score;
    case "plasticScore":
      return r.result.categories.plastic.score;
    case "clothingScore":
      return r.result.categories.clothing.score;
  }
}

export function meets(goal: Pick<Goal, "comparator" | "target">, value: number | null) {
  if (value == null) return false;
  return goal.comparator === "lte" ? value <= goal.target : value >= goal.target;
}

export interface GoalProgress {
  goal: Goal;
  status: "active" | "completed" | "archived";
  /** Consecutive qualifying weeks ending at the latest check-in. */
  currentRun: number;
  bestRun: number;
  completedWeek: WeekKey | null;
  latestValue: number | null;
  checkins: { week: WeekKey; value: number | null; met: boolean }[];
}

/**
 * Goals are verified only from weekly check-ins on or after the goal's start
 * week, so a goal cannot be completed by data that existed before it was set.
 */
export function goalProgress(goal: Goal, records: ScoreRecord[]): GoalProgress {
  const rows = weeklySeries(records)
    .filter((r) => r.source === "checkin" && compareWeeks(r.week, goal.startWeek) >= 0)
    .map((r) => {
      const value = metricValue(r, goal.metric);
      return { week: r.week, value, met: meets(goal, value) };
    });

  let run = 0;
  let best = 0;
  let completedWeek: WeekKey | null = null;
  let prevWeek: WeekKey | null = null;
  for (const row of rows) {
    const consecutive = prevWeek != null && addWeeks(prevWeek, 1) === row.week;
    if (!row.met) run = 0;
    else run = consecutive && run > 0 ? run + 1 : 1;
    best = Math.max(best, run);
    if (!completedWeek && run >= goal.weeks) completedWeek = row.week;
    prevWeek = row.week;
  }
  const status = completedWeek ? "completed" : goal.archived ? "archived" : "active";
  return {
    goal,
    status,
    currentRun: run,
    bestRun: best,
    completedWeek,
    latestValue: rows.length ? rows[rows.length - 1].value : null,
    checkins: rows,
  };
}
