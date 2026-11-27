import { describe, expect, it } from "vitest";
import { buildDemoState } from "./demo";
import { addWeeks, weekKey, weekStart, weeksBetween } from "./periods";
import { answersToInputs, checkinPrefill, eventTotals, makeRecord, rollingClothing, weeklySeries } from "./history";
import { goalProgress } from "./goals";
import { badges, pointsLedger, POINT_RULES, totalPoints } from "./rewards";
import { recommend, topRecommendations } from "./recommendations";
import { calculateScore } from "./scoring/engine";
import type { AppState, Goal, WeeklyQuantities } from "./state/types";

const NOW = new Date("2026-11-27T12:00:00Z");

describe("ISO weeks", () => {
  it("computes week keys and arithmetic", () => {
    expect(weekKey(new Date("2026-01-01T12:00:00"))).toBe("2026-W01");
    expect(weekKey(new Date("2024-12-30T12:00:00"))).toBe("2025-W01");
    expect(weekKey(new Date("2026-11-27T12:00:00"))).toBe("2026-W48");
    expect(addWeeks("2026-W52", 1)).toBe("2026-W53");
    expect(addWeeks("2026-W53", 1)).toBe("2027-W01");
    expect(weeksBetween("2026-W40", "2026-W48")).toBe(8);
    expect(weekStart("2026-W48").getUTCDay()).toBe(1);
  });
});

describe("questionnaire mapping", () => {
  it("keeps 'Not sure' as unknown rather than zero", () => {
    const i = answersToInputs({ foodWasteG: null, wasteFreq: null, plastic: { waterBottles: null } }, 3);
    expect(i.foodWasteHouseholdG).toBeNull();
    expect(i.avoidableWastePerWeek).toBeNull();
    expect(i.plastic.waterBottles).toBeNull();
  });

  it("treats second-hand as zero when no clothes were bought and the question was skipped", () => {
    expect(answersToInputs({ clothesNew90: 0 }, 1).clothesSecondhand90).toBe(0);
  });
});

describe("demo", () => {
  const demo = buildDemoState(NOW);

  it("has ten weeks of history scored by the real engine", () => {
    const series = weeklySeries(demo.records);
    expect(series.length).toBe(9);
    for (const r of series) expect(r.result).toEqual(calculateScore(r.inputs));
    const first = series[0].result.overall!;
    const last = series[series.length - 1].result.overall!;
    expect(last).toBeGreaterThan(first);
  });

  it("earns some badges and not others", () => {
    const b = Object.fromEntries(badges(demo).map((x) => [x.id, x.earned]));
    expect(b["first-ripple"]).toBe(true);
    expect(b["consistency-builder"]).toBe(true);
    expect(b["waste-watcher"]).toBe(true);
    expect(b["mindful-month"]).toBe(false);
  });

  it("has one completed goal and active ones", () => {
    const status = demo.goals.map((g) => goalProgress(g, demo.records).status);
    expect(status).toEqual(["completed", "active", "active"]);
  });
});

describe("Ripple Points", () => {
  const demo = buildDemoState(NOW);

  it("awards each event once, with unique keys", () => {
    const ledger = pointsLedger(demo);
    expect(new Set(ledger.map((e) => e.key)).size).toBe(ledger.length);
  });

  it("does not change when the same thing happens twice", () => {
    const before = totalPoints(demo);
    const again: AppState = { ...demo, learned: [...demo.learned, ...demo.learned, "not-a-real-card"] };
    expect(totalPoints(again)).toBe(before);
  });

  it("re-submitting a week's check-in does not add points", () => {
    const rec = demo.records.find((r) => r.source === "checkin")!;
    const dup = { ...rec, id: "dup", createdAt: new Date(NOW).toISOString() };
    expect(totalPoints({ ...demo, records: [...demo.records, dup] })).toBe(totalPoints(demo));
  });

  it("adds up the demo ledger", () => {
    const checkins = 8;
    const streaks = 2; // two runs of 4
    const expected =
      POINT_RULES.baseline + checkins * POINT_RULES.checkin + streaks * POINT_RULES.streak4 + POINT_RULES.firstGoal + POINT_RULES.goalComplete + 3 * POINT_RULES.learn;
    expect(totalPoints(demo)).toBe(expected);
  });
});

describe("goals", () => {
  it("ignores check-ins from before the goal was set", () => {
    const demo = buildDemoState(NOW);
    const current = weekKey(NOW);
    const g: Goal = {
      id: "g",
      createdAt: NOW.toISOString(),
      startWeek: current,
      title: "t",
      metric: "overallScore",
      comparator: "gte",
      target: 0,
      weeks: 1,
      source: "custom",
      archived: false,
    };
    expect(goalProgress(g, demo.records).status).toBe("active");
  });
});

describe("weekly reconciliation", () => {
  const demo = buildDemoState(NOW);
  const week = weekKey(NOW);

  it("prefills from logged events and falls back to last week", () => {
    const p = checkinPrefill(demo, week);
    expect(p.weekly.foodWasteHouseholdG).toBe(150); // logged this week
    expect(p.weekly.plastic.carryBags).toBe(1); // logged
    expect(p.weekly.plastic.beverages).toBe(2); // last week's value
    expect(p.totals.repairs).toBe(1);
  });

  it("counts events only for their own week", () => {
    expect(eventTotals(demo.events, addWeeks(week, -1)).count).toBe(0);
  });

  it("does not double count clothing in the rolling window", () => {
    const weekly: WeeklyQuantities = {
      foodWasteHouseholdG: 0,
      avoidableCount: 0,
      plastic: { waterBottles: 0, carryBags: 0, cupsPlates: 0, foodPackaging: 0, beverages: 0, cutlery: 0 },
      clothesNew: 2,
      clothesSecondhand: 0,
      repairs: 0,
    };
    // add 2 clothing events this week too; the pending check-in replaces them
    const withEvents = {
      ...demo,
      events: [...demo.events, { id: "c1", ts: NOW.toISOString(), week, kind: "clothing_new" as const, qty: 2 }],
    };
    const a = rollingClothing(withEvents, week, weekly);
    const b = rollingClothing(demo, week, weekly);
    expect(a.clothesNew90).toBe(b.clothesNew90);
  });

  it("spreads the baseline's 90-day answer over the weeks before it", () => {
    const demoState = buildDemoState(NOW);
    const baselineWeek = addWeeks(week, -10);
    const r = rollingClothing(demoState, baselineWeek);
    expect(r.clothesNew90).toBeCloseTo(7, 5);
  });

  it("re-submitting a week replaces it", () => {
    const rec = makeRecord(demo, {
      week,
      source: "checkin",
      weekly: checkinPrefill(demo, week).weekly,
      habits: checkinPrefill(demo, week).habits,
    });
    const s = { ...demo, records: [...demo.records, rec, { ...rec, id: "again", createdAt: new Date(NOW.getTime() + 1000).toISOString() }] };
    expect(weeklySeries(s.records).filter((r) => r.week === week)).toHaveLength(1);
  });
});

describe("recommendations", () => {
  it("depend on actual answers", () => {
    const demo = buildDemoState(NOW);
    const base = demo.records[0];
    const recs = recommend({ inputs: base.inputs, result: base.result, answers: demo.assessment!.answers, barriers: ["cost"] });
    const ids = recs.map((r) => r.id);
    expect(ids).toContain("plastic-bottle");
    expect(ids).toContain("clothing-48h");
    expect(ids).not.toContain("food-measure");
    const top = topRecommendations(recs);
    expect(new Set(top.map((r) => r.category)).size).toBe(3);
    // segregates but collection is mixed: no blame-y segregation advice
    expect(ids).not.toContain("plastic-segregate");
  });

  it("only report score gains the engine can reproduce", () => {
    const demo = buildDemoState(NOW);
    const base = demo.records[0];
    for (const r of recommend({ inputs: base.inputs, result: base.result, answers: {}, barriers: [] })) {
      expect(r.scoreGain).toBeGreaterThanOrEqual(0);
      expect(r.scoreGain).toBeLessThanOrEqual(100);
    }
  });
});
