"use client";

import { useMemo } from "react";
import { useEcho } from "./state/store";
import { baselineRecord, comparablePair, currentWeek, weeklySeries } from "./history";
import { recommend, topRecommendations } from "./recommendations";
import { badges, currentStreak, pointsLedger } from "./rewards";
import { goalProgress } from "./goals";

/** Everything pages need, derived once from the stored state. */
export function useEchoData() {
  const { ready, state } = useEcho();
  const derived = useMemo(() => {
    if (!state) return null;
    const series = weeklySeries(state.records);
    const { latest, previous } = comparablePair(state.records);
    const baseline = baselineRecord(state.records);
    const recs = latest
      ? recommend({ inputs: latest.inputs, result: latest.result, answers: state.assessment?.answers ?? {}, barriers: state.assessment?.answers.barriers ?? [] })
      : [];
    const ledger = pointsLedger(state);
    return {
      series,
      latest,
      previous,
      baseline,
      recs,
      top: topRecommendations(recs, 3),
      ledger,
      points: ledger.reduce((s, e) => s + e.points, 0),
      badges: badges(state),
      streak: currentStreak(state.records),
      goals: state.goals.map((g) => goalProgress(g, state.records)),
      week: currentWeek(),
      checkedInThisWeek: state.records.some((r) => r.week === currentWeek() && r.source === "checkin"),
    };
  }, [state]);
  return { ready, state, d: derived };
}
