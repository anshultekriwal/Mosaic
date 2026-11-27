import { calculateScore, emptyInputs } from "./scoring/engine";
import { PLASTIC_ITEMS, REUSABLE_KINDS, type PlasticItem, type ScoreInputs } from "./scoring/types";
import { addWeeks, compareWeeks, ROLLING_WEEKS, weekKey, type WeekKey } from "./periods";
import type { Answers, AppState, Habits, LogEvent, ScoreRecord, WasteFreq, WeeklyQuantities } from "./state/types";

/** Answer → estimated incidents per week. Provisional mapping, documented in /methodology. */
export const WASTE_FREQ_PER_WEEK: Record<WasteFreq, number> = {
  almost_never: 0.25,
  "1_2_week": 1.5,
  "3_4_week": 3.5,
  daily: 6.5,
};

const v = <T>(x: T | undefined | null): T | null => (x === undefined ? null : x);

export function habitsFromAnswers(a: Answers): Habits {
  return {
    leftovers: v(a.leftovers),
    planning: v(a.planning),
    reusables: Object.fromEntries(REUSABLE_KINDS.map((k) => [k, v(a.reusables?.[k])])) as Habits["reusables"],
    disposal: v(a.disposal),
    collection: v(a.collection),
    repair: v(a.repair),
    endOfUse: v(a.endOfUse),
  };
}

export function answersToInputs(a: Answers, householdSize: number | null): ScoreInputs {
  const h = habitsFromAnswers(a);
  return {
    ...emptyInputs(),
    ...h,
    householdSize,
    foodWasteHouseholdG: v(a.foodWasteG),
    avoidableWastePerWeek: a.wasteFreq ? WASTE_FREQ_PER_WEEK[a.wasteFreq] : null,
    plastic: Object.fromEntries(PLASTIC_ITEMS.map((k) => [k, v(a.plastic?.[k])])) as ScoreInputs["plastic"],
    clothesNew90: v(a.clothesNew90),
    clothesSecondhand90:
      a.clothesNew90 === 0 && a.clothesSecondhand90 === undefined ? 0 : v(a.clothesSecondhand90),
  };
}

export function sortedRecords(records: ScoreRecord[]) {
  return [...records].sort((a, b) => compareWeeks(a.week, b.week) || a.createdAt.localeCompare(b.createdAt));
}

/** One record per week: the latest one wins (a check-in supersedes a same-week baseline). */
export function weeklySeries(records: ScoreRecord[]): ScoreRecord[] {
  const byWeek = new Map<WeekKey, ScoreRecord>();
  for (const r of sortedRecords(records)) byWeek.set(r.week, r);
  return [...byWeek.values()];
}

export function baselineRecord(records: ScoreRecord[]) {
  return sortedRecords(records).find((r) => r.source === "baseline") ?? null;
}

export function latestRecord(records: ScoreRecord[]) {
  const s = weeklySeries(records);
  return s.length ? s[s.length - 1] : null;
}

/** Latest and the previous record scored with the same algorithm version. */
export function comparablePair(records: ScoreRecord[]) {
  const s = weeklySeries(records);
  const latest = s[s.length - 1] ?? null;
  if (!latest) return { latest: null, previous: null };
  const previous = [...s.slice(0, -1)].reverse().find((r) => r.result.algorithmVersion === latest.result.algorithmVersion) ?? null;
  return { latest, previous };
}

export interface EventTotals {
  foodBinnedG: number;
  takeaway: number;
  plastic: Record<PlasticItem, number>;
  plasticAvoided: number;
  clothesNew: number;
  clothesSecondhand: number;
  repairs: number;
  count: number;
}

export function eventTotals(events: LogEvent[], week: WeekKey): EventTotals {
  const t: EventTotals = {
    foodBinnedG: 0,
    takeaway: 0,
    plastic: Object.fromEntries(PLASTIC_ITEMS.map((k) => [k, 0])) as Record<PlasticItem, number>,
    plasticAvoided: 0,
    clothesNew: 0,
    clothesSecondhand: 0,
    repairs: 0,
    count: 0,
  };
  for (const e of events) {
    if (e.week !== week) continue;
    t.count++;
    switch (e.kind) {
      case "food_binned":
        t.foodBinnedG += e.qty;
        break;
      case "takeaway":
        t.takeaway += e.qty;
        break;
      case "plastic_used":
        if (e.item) t.plastic[e.item] += e.qty;
        break;
      case "plastic_avoided":
        t.plasticAvoided += e.qty;
        break;
      case "clothing_new":
        t.clothesNew += e.qty;
        break;
      case "clothing_secondhand":
        t.clothesSecondhand += e.qty;
        break;
      case "clothing_repaired":
        t.repairs += e.qty;
        break;
    }
  }
  return t;
}

/**
 * Rolling 90-day clothing totals for the 13 ISO weeks ending at `week`.
 * Each week contributes, in order of preference:
 *  1. the check-in for that week;
 *  2. for weeks up to the baseline, the baseline's 90-day answer spread evenly (÷ 13);
 *  3. otherwise the quick-log events for that week.
 */
export function rollingClothing(state: Pick<AppState, "records" | "events">, week: WeekKey, pending?: WeeklyQuantities) {
  const baseline = baselineRecord(state.records);
  const checkins = new Map(
    weeklySeries(state.records.filter((r) => r.source === "checkin")).map((r) => [r.week, r.weekly] as const),
  );
  let newSum = 0;
  let shSum = 0;
  for (let i = 0; i < ROLLING_WEEKS; i++) {
    const w = addWeeks(week, -i);
    const q = w === week && pending ? pending : checkins.get(w);
    if (q) {
      newSum += q.clothesNew ?? 0;
      shSum += q.clothesSecondhand ?? 0;
    } else if (baseline && compareWeeks(w, baseline.week) <= 0) {
      newSum += (baseline.inputs.clothesNew90 ?? 0) / ROLLING_WEEKS;
      shSum += (baseline.inputs.clothesSecondhand90 ?? 0) / ROLLING_WEEKS;
    } else {
      const t = eventTotals(state.events, w);
      newSum += t.clothesNew;
      shSum += t.clothesSecondhand;
    }
  }
  const r1 = (n: number) => Math.round(n * 10) / 10;
  return { clothesNew90: r1(newSum), clothesSecondhand90: r1(shSum) };
}

export function checkinInputs(
  state: Pick<AppState, "records" | "events" | "profile">,
  week: WeekKey,
  weekly: WeeklyQuantities,
  habits: Habits,
): ScoreInputs {
  const rolling = rollingClothing(state, week, weekly);
  return {
    ...emptyInputs(),
    ...habits,
    householdSize: state.profile?.householdSize ?? null,
    foodWasteHouseholdG: weekly.foodWasteHouseholdG,
    avoidableWastePerWeek: weekly.avoidableCount,
    plastic: { ...weekly.plastic },
    ...rolling,
  };
}

let idCounter = 0;
export function newId(prefix = "id") {
  idCounter = (idCounter + 1) % 1e6;
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}${rand}`;
}

export function makeRecord(
  state: Pick<AppState, "records" | "events" | "profile">,
  args: { week: WeekKey; source: "baseline" | "checkin"; weekly: WeeklyQuantities | null; habits: Habits; inputs?: ScoreInputs; now?: Date; id?: string },
): ScoreRecord {
  const inputs = args.inputs ?? checkinInputs(state, args.week, args.weekly!, args.habits);
  return {
    id: args.id ?? newId("rec"),
    week: args.week,
    createdAt: (args.now ?? new Date()).toISOString(),
    source: args.source,
    weekly: args.weekly,
    habits: args.habits,
    inputs,
    result: calculateScore(inputs),
  };
}

/** Starting values for a weekly check-in: logged events where present, otherwise last week's values. */
export function checkinPrefill(state: Pick<AppState, "records" | "events" | "assessment">, week: WeekKey) {
  const series = weeklySeries(state.records);
  const existing = series.find((r) => r.week === week && r.source === "checkin");
  const prev = [...series].reverse().find((r) => compareWeeks(r.week, week) < 0 || (r.week === week && r.source === "baseline"));
  const t = eventTotals(state.events, week);

  const prevWeekly: WeeklyQuantities | null = prev?.weekly ?? (prev ? baselineAsWeek(prev) : null);
  const pick = (logged: number, prior: number | null | undefined) => (logged > 0 ? logged : (prior ?? null));

  const weekly: WeeklyQuantities = existing?.weekly ?? {
    foodWasteHouseholdG: pick(t.foodBinnedG, prevWeekly?.foodWasteHouseholdG),
    avoidableCount: prevWeekly?.avoidableCount ?? null,
    plastic: Object.fromEntries(PLASTIC_ITEMS.map((k) => [k, pick(t.plastic[k], prevWeekly?.plastic[k])])) as WeeklyQuantities["plastic"],
    clothesNew: t.clothesNew,
    clothesSecondhand: t.clothesSecondhand,
    repairs: t.repairs,
  };
  const habits = existing?.habits ?? prev?.habits ?? habitsFromAnswers(state.assessment?.answers ?? {});
  return { weekly, habits, totals: t, previous: prevWeekly, editing: Boolean(existing) };
}

function baselineAsWeek(r: ScoreRecord): WeeklyQuantities {
  return {
    foodWasteHouseholdG: r.inputs.foodWasteHouseholdG,
    avoidableCount: r.inputs.avoidableWastePerWeek == null ? null : Math.round(r.inputs.avoidableWastePerWeek),
    plastic: { ...r.inputs.plastic },
    clothesNew: 0,
    clothesSecondhand: 0,
    repairs: 0,
  };
}

export function currentWeek(now = new Date()) {
  return weekKey(now);
}

/** Every ISO week from the first record to the last, with null where nothing was recorded, so charts keep even spacing and show gaps. */
export function weeklyTimeline(records: ScoreRecord[]): { week: WeekKey; record: ScoreRecord | null }[] {
  const s = weeklySeries(records);
  if (!s.length) return [];
  const byWeek = new Map(s.map((r) => [r.week, r] as const));
  const out: { week: WeekKey; record: ScoreRecord | null }[] = [];
  for (let w = s[0].week; compareWeeks(w, s[s.length - 1].week) <= 0; w = addWeeks(w, 1)) out.push({ week: w, record: byWeek.get(w) ?? null });
  return out;
}
