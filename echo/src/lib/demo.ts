import { answersToInputs, habitsFromAnswers, makeRecord } from "./history";
import { addWeeks, weekKey, weekStart } from "./periods";
import type { Answers, AppState, Goal, Habits, LogEvent, ScoreRecord, WeeklyQuantities } from "./state/types";

/**
 * A fictional demo person with ten weeks of history. Everything goes through
 * the same scoring engine as real data. The data is relative to "now" so the
 * charts always show recent weeks.
 */
export const DEMO_NAME = "Ria";

const BASE_ANSWERS: Answers = {
  vegFreq: "daily",
  nonVegFreq: "1_2_week",
  mealsOut: 2,
  deliveries: 3,
  processed: "1_2_week",
  foodWasteG: 1200,
  wasteFreq: "1_2_week",
  leftovers: "mixed",
  planning: "sometimes",
  plastic: { waterBottles: 4, carryBags: 3, cupsPlates: 2, foodPackaging: 3, beverages: 3, cutlery: 1 },
  reusables: { bottle: "sometimes", bag: "often", container: "rarely", cup: "never", cutlery: "na" },
  disposal: "segregate",
  collection: "mixed",
  clothesNew90: 7,
  clothesSecondhand90: 0,
  essentialCount: 3,
  fastFashion: "often",
  repair: "rarely",
  endOfUse: "store",
  keepYears: "1_2",
  barriers: ["convenience", "cost"],
};

// Weeks -9 … -1 relative to the current week. `null` = no check-in that week.
const WEEKS: (null | { food: number; avoid: number; p: [number, number, number, number, number, number]; cn: number; cs: number; rep: number })[] = [
  { food: 1100, avoid: 2, p: [4, 3, 2, 3, 3, 1], cn: 1, cs: 0, rep: 0 },
  { food: 1000, avoid: 2, p: [3, 2, 2, 3, 3, 0], cn: 0, cs: 0, rep: 1 },
  { food: 950, avoid: 1, p: [2, 2, 1, 3, 2, 0], cn: 1, cs: 0, rep: 0 },
  { food: 800, avoid: 1, p: [2, 1, 2, 2, 3, 0], cn: 0, cs: 1, rep: 0 },
  null,
  { food: 700, avoid: 1, p: [1, 1, 1, 2, 2, 0], cn: 0, cs: 0, rep: 1 },
  { food: 600, avoid: 1, p: [1, 1, 1, 2, 2, 0], cn: 0, cs: 0, rep: 0 },
  { food: 560, avoid: 0, p: [1, 0, 1, 2, 2, 0], cn: 0, cs: 0, rep: 1 },
  { food: 520, avoid: 1, p: [0, 1, 1, 1, 2, 0], cn: 0, cs: 0, rep: 0 },
];

function habitsAt(offset: number): Habits {
  const h = habitsFromAnswers(BASE_ANSWERS);
  return {
    ...h,
    leftovers: offset >= -6 ? "eaten" : "mixed",
    planning: offset >= -4 ? "often" : "sometimes",
    reusables: {
      bottle: offset >= -3 ? "always" : offset >= -8 ? "often" : "sometimes",
      bag: "often",
      container: offset >= -4 ? "sometimes" : "rarely",
      cup: offset >= -6 ? "sometimes" : "never",
      cutlery: "na",
    },
    repair: offset >= -2 ? "often" : offset >= -6 ? "sometimes" : "rarely",
    endOfUse: offset >= -3 ? "donate" : "store",
  };
}

export function buildDemoState(now = new Date()): AppState {
  const current = weekKey(now);
  const at = (offset: number, dayHours = 3 * 24 + 19) => new Date(weekStart(addWeeks(current, offset)).getTime() + dayHours * 3_600_000).toISOString();

  const state: AppState = {
    schemaVersion: 1,
    mode: "demo",
    createdAt: at(-10, 10),
    profile: {
      nickname: DEMO_NAME,
      ageGroup: "18_24",
      city: "Pune",
      locality: "",
      setting: "urban",
      householdSize: 4,
      decider: "shared",
      weeklyReminder: true,
    },
    consent: { community: false },
    assessment: { answers: BASE_ANSWERS, step: 0, startedAt: at(-10, 10), updatedAt: at(-10, 11), completedAt: at(-10, 11) },
    records: [],
    events: [],
    goals: [],
    learned: ["food-55kg", "plastic-cutlery", "clothing-48h"],
  };

  const baseline: ScoreRecord = makeRecord(state, {
    id: "demo_baseline",
    week: addWeeks(current, -10),
    source: "baseline",
    weekly: null,
    habits: habitsFromAnswers(BASE_ANSWERS),
    inputs: answersToInputs(BASE_ANSWERS, 4),
    now: new Date(at(-10, 11)),
  });
  state.records.push(baseline);

  WEEKS.forEach((w, idx) => {
    if (!w) return;
    const offset = idx - 9;
    const weekly: WeeklyQuantities = {
      foodWasteHouseholdG: w.food,
      avoidableCount: w.avoid,
      plastic: { waterBottles: w.p[0], carryBags: w.p[1], cupsPlates: w.p[2], foodPackaging: w.p[3], beverages: w.p[4], cutlery: w.p[5] },
      clothesNew: w.cn,
      clothesSecondhand: w.cs,
      repairs: w.rep,
    };
    state.records.push(
      makeRecord(state, { id: `demo_w${offset}`, week: addWeeks(current, offset), source: "checkin", weekly, habits: habitsAt(offset), now: new Date(at(offset)) }),
    );
  });

  const goal = (id: string, offset: number, g: Omit<Goal, "id" | "createdAt" | "startWeek" | "archived" | "source">): Goal => ({
    id,
    createdAt: at(offset, 12),
    startWeek: addWeeks(current, offset),
    source: "recommendation",
    archived: false,
    ...g,
  });
  state.goals = [
    goal("demo_goal_bottles", -8, { title: "Use 2 or fewer single-use bottles a week", metric: "waterBottles", comparator: "lte", target: 2, weeks: 2 }),
    goal("demo_goal_food", -4, { title: "Keep food waste to 125 g per person a week", metric: "foodWastePerPersonG", comparator: "lte", target: 125, weeks: 2 }),
    goal("demo_goal_clothes", -3, { title: "No new garments for 4 weeks", metric: "clothesNew", comparator: "lte", target: 0, weeks: 4 }),
  ];

  const ev = (mins: number, e: Omit<LogEvent, "id" | "ts" | "week">, i: number): LogEvent => {
    const ts = new Date(Math.max(now.getTime() - mins * 60_000, weekStart(current).getTime() + i * 60_000));
    return { id: `demo_ev${i}`, ts: ts.toISOString(), week: weekKey(ts), ...e };
  };
  state.events = [
    ev(600, { kind: "plastic_avoided", qty: 2 }, 1),
    ev(480, { kind: "food_binned", qty: 150 }, 2),
    ev(300, { kind: "plastic_used", item: "carryBags", qty: 1 }, 3),
    ev(200, { kind: "takeaway", qty: 1 }, 4),
    ev(90, { kind: "clothing_repaired", qty: 1 }, 5),
  ];
  return state;
}
