import { perPersonFoodWaste, plasticTotal } from "./scoring/engine";
import { addWeeks, type WeekKey } from "./periods";
import { baselineRecord, weeklySeries } from "./history";
import { goalProgress } from "./goals";
import { LEARN_CARDS } from "./content/learn";
import type { AppState, ScoreRecord } from "./state/types";

/**
 * Ripple Points reward engagement, separately from the ECHO Score.
 * The ledger is derived from the person's data every time, never stored as a
 * running total, so each eligible event can only ever count once and there is
 * nothing to farm: opening the app or tapping buttons earns nothing.
 */
export const POINT_RULES = {
  baseline: 25,
  checkin: 10,
  firstGoal: 15,
  goalComplete: 20,
  learn: 5,
  streak4: 15,
} as const;

export interface PointEntry {
  key: string;
  label: string;
  points: number;
  at: string;
}

function checkinWeeks(records: ScoreRecord[]): WeekKey[] {
  return weeklySeries(records.filter((r) => r.source === "checkin")).map((r) => r.week);
}

/** Lengths of runs of consecutive weekly check-ins, in order. */
export function streakRuns(weeks: WeekKey[]): { start: WeekKey; end: WeekKey; length: number }[] {
  const runs: { start: WeekKey; end: WeekKey; length: number }[] = [];
  for (const w of weeks) {
    const last = runs[runs.length - 1];
    if (last && addWeeks(last.end, 1) === w) {
      last.end = w;
      last.length++;
    } else runs.push({ start: w, end: w, length: 1 });
  }
  return runs;
}

export function currentStreak(records: ScoreRecord[]) {
  const runs = streakRuns(checkinWeeks(records));
  return runs.length ? runs[runs.length - 1].length : 0;
}

export function pointsLedger(state: Pick<AppState, "records" | "goals" | "learned">): PointEntry[] {
  const out: PointEntry[] = [];
  const baseline = baselineRecord(state.records);
  if (baseline) out.push({ key: "baseline", label: "Completed your first ECHO assessment", points: POINT_RULES.baseline, at: baseline.createdAt });

  for (const r of weeklySeries(state.records.filter((x) => x.source === "checkin"))) {
    out.push({ key: `checkin:${r.week}`, label: `Weekly check-in`, points: POINT_RULES.checkin, at: r.createdAt });
  }

  for (const run of streakRuns(checkinWeeks(state.records))) {
    for (let n = 4; n <= run.length; n += 4) {
      const week = addWeeks(run.start, n - 1);
      const rec = state.records.find((r) => r.week === week && r.source === "checkin");
      out.push({ key: `streak:${run.start}:${n}`, label: `${n} weeks of check-ins in a row`, points: POINT_RULES.streak4, at: rec?.createdAt ?? "" });
    }
  }

  const goals = [...state.goals].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (goals.length) out.push({ key: "goal:first", label: "Set your first goal", points: POINT_RULES.firstGoal, at: goals[0].createdAt });
  for (const g of goals) {
    const p = goalProgress(g, state.records);
    if (p.completedWeek) {
      const rec = state.records.find((r) => r.week === p.completedWeek && r.source === "checkin");
      out.push({ key: `goal:done:${g.id}`, label: `Completed goal: ${g.title}`, points: POINT_RULES.goalComplete, at: rec?.createdAt ?? g.createdAt });
    }
  }

  const valid = new Set(LEARN_CARDS.map((c) => c.id));
  for (const id of new Set(state.learned)) {
    if (valid.has(id)) {
      const card = LEARN_CARDS.find((c) => c.id === id)!;
      out.push({ key: `learn:${id}`, label: `Explored: ${card.title}`, points: POINT_RULES.learn, at: "" });
    }
  }

  // Keys are unique by construction; this guard documents and enforces it.
  const seen = new Set<string>();
  return out.filter((e) => (seen.has(e.key) ? false : (seen.add(e.key), true)));
}

export function totalPoints(state: Pick<AppState, "records" | "goals" | "learned">) {
  return pointsLedger(state).reduce((s, e) => s + e.points, 0);
}

export interface BadgeStatus {
  id: string;
  name: string;
  description: string;
  requirement: string;
  current: number;
  target: number;
  earned: boolean;
}

function longestRun(records: ScoreRecord[], pred: (r: ScoreRecord) => boolean) {
  const weeks = weeklySeries(records.filter((r) => r.source === "checkin" && pred(r))).map((r) => r.week);
  return streakRuns(weeks).reduce((m, r) => Math.max(m, r.length), 0);
}

export function badges(state: Pick<AppState, "records" | "goals" | "learned">): BadgeStatus[] {
  const checkins = weeklySeries(state.records.filter((r) => r.source === "checkin"));
  const hasBaseline = Boolean(baselineRecord(state.records));
  const lowWaste = checkins.filter((r) => {
    const pp = perPersonFoodWaste(r.inputs);
    return pp != null && pp <= 250;
  }).length;
  const rewear = longestRun(state.records, (r) => r.weekly?.clothesNew === 0);
  const consistency = longestRun(state.records, () => true);
  const mindful = longestRun(state.records, (r) => {
    const t = plasticTotal(r.inputs.plastic).total;
    return t != null && t <= 5;
  });
  const conscious = Math.max(0, ...weeklySeries(state.records).map((r) => r.result.overall ?? 0));

  const b = (id: string, name: string, description: string, requirement: string, current: number, target: number): BadgeStatus => ({
    id,
    name,
    description,
    requirement,
    current: Math.min(current, target),
    target,
    earned: current >= target,
  });

  return [
    b("first-ripple", "First Ripple", "The first step: you looked at your own habits.", "Complete your first ECHO assessment.", hasBaseline ? 1 : 0, 1),
    b("waste-watcher", "Waste Watcher", "Keeping food on plates and out of bins.", "Log 3 weekly check-ins with 250 g or less of food thrown away per person.", lowWaste, 3),
    b("rewear-hero", "Rewear Hero", "Getting more out of the wardrobe you already have.", "4 weekly check-ins in a row with no new garments bought.", rewear, 4),
    b("consistency-builder", "Consistency Builder", "Showing up is how habits change.", "Complete weekly check-ins 4 weeks in a row.", consistency, 4),
    b("mindful-month", "Mindful Month", "A month of light plastic use.", "4 weekly check-ins in a row with 5 or fewer single-use plastic items.", mindful, 4),
    b("conscious-consumer", "Conscious Consumer", "Reaching the Conscious Choices milestone.", "Reach an overall ECHO Score of 70 or more.", conscious, 70),
  ];
}
