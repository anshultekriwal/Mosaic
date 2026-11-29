"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, CheckCircle2, Plus, Target } from "lucide-react";
import { RequireScore, RecommendationCard } from "@/components/echo";
import { Button, Card, Counter, EmptyState, Eyebrow, PageHeader, Pill, ProgressBar } from "@/components/ui";
import { METRIC_META, type GoalProgress } from "@/lib/goals";
import { weekLabel } from "@/lib/periods";
import { actions } from "@/lib/state/store";
import { POINT_RULES } from "@/lib/rewards";
import { cn } from "@/lib/cn";
import type { GoalMetric } from "@/lib/state/types";

export default function GoalsPage() {
  return (
    <RequireScore>
      {({ goals, top }) => {
        const active = goals.filter((g) => g.status === "active");
        const done = goals.filter((g) => g.status === "completed");
        const archived = goals.filter((g) => g.status === "archived");
        const suggestions = top.filter((r) => r.goal);
        return (
          <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
            <PageHeader eyebrow="My ECHO Score · My Goals" title="Small, measurable, yours">
              Goals are checked against your weekly check-ins from the week you set them. Completing one earns {POINT_RULES.goalComplete} Ripple Points, once.
            </PageHeader>

            <section aria-labelledby="active-h">
              <h2 id="active-h" className="mb-4 font-display text-2xl font-semibold">
                Active ({active.length})
              </h2>
              {active.length ? (
                <div className="grid gap-5 md:grid-cols-2">
                  {active.map((g) => (
                    <GoalCard key={g.goal.id} p={g} />
                  ))}
                </div>
              ) : (
                <EmptyState icon={<Target className="h-5 w-5" />} title="No active goals">
                  Pick a suggestion below, build your own, or turn a scenario from Insights into a goal.
                </EmptyState>
              )}
            </section>

            <CustomGoal />

            {suggestions.length > 0 && (
              <section aria-labelledby="sugg-h" className="mt-12">
                <Eyebrow>Suggested next actions</Eyebrow>
                <h2 id="sugg-h" className="mb-4 mt-1 font-display text-2xl font-semibold">
                  Ready-made goals for you
                </h2>
                <div className="grid gap-5 md:grid-cols-3">
                  {suggestions.map((r) => (
                    <RecommendationCard key={r.id} rec={r} compact />
                  ))}
                </div>
              </section>
            )}

            {done.length > 0 && (
              <section aria-labelledby="done-h" className="mt-12">
                <h2 id="done-h" className="mb-4 font-display text-2xl font-semibold">
                  Completed ({done.length})
                </h2>
                <div className="grid gap-5 md:grid-cols-2">
                  {done.map((g) => (
                    <GoalCard key={g.goal.id} p={g} />
                  ))}
                </div>
              </section>
            )}

            {archived.length > 0 && (
              <section aria-labelledby="arch-h" className="mt-12">
                <h2 id="arch-h" className="mb-4 font-display text-xl font-semibold text-ink-soft">
                  Archived
                </h2>
                <div className="grid gap-5 md:grid-cols-2">
                  {archived.map((g) => (
                    <GoalCard key={g.goal.id} p={g} />
                  ))}
                </div>
              </section>
            )}
          </div>
        );
      }}
    </RequireScore>
  );
}

function GoalCard({ p }: { p: GoalProgress }) {
  const m = METRIC_META[p.goal.metric];
  const done = p.status === "completed";
  return (
    <Card className={cn("p-5", done && "bg-sage-soft/60", p.status === "archived" && "opacity-70")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap gap-2">
            {done ? (
              <Pill className="bg-sage text-moss">
                <CheckCircle2 className="h-3.5 w-3.5" /> Completed {p.completedWeek && `· ${weekLabel(p.completedWeek, { short: true })}`}
              </Pill>
            ) : (
              <Pill>{p.goal.source === "scenario" ? "From a scenario" : p.goal.source === "custom" ? "Custom" : "Suggested"}</Pill>
            )}
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold">{p.goal.title}</h3>
          <p className="mt-1 text-sm text-ink-soft">
            {m.label} {p.goal.comparator === "lte" ? "≤" : "≥"} {p.goal.target} {m.unit}, {p.goal.weeks} check-in{p.goal.weeks > 1 ? "s" : ""} in a row. Since {weekLabel(p.goal.startWeek, { short: true })}.
          </p>
        </div>
        {!done && (
          <button
            type="button"
            onClick={() => actions.archiveGoal(p.goal.id, p.status !== "archived")}
            className="rounded-full p-2 text-ink-mute hover:bg-sand hover:text-ink"
            aria-label={p.status === "archived" ? "Restore goal" : "Archive goal"}
          >
            {p.status === "archived" ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
          </button>
        )}
      </div>
      <div className="mt-4">
        <div className="mb-1 flex justify-between text-sm">
          <span>
            Latest: <strong className="tabular">{p.latestValue ?? "no check-in yet"}</strong>
          </span>
          <span className="tabular">
            {done ? p.goal.weeks : p.currentRun} / {p.goal.weeks}
          </span>
        </div>
        <ProgressBar value={done ? p.goal.weeks : p.currentRun} max={p.goal.weeks} label={`Progress: ${p.goal.title}`} color={done ? "bg-[#5E8D52]" : "bg-forest"} />
      </div>
      {p.checkins.length > 0 && (
        <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Check-ins since this goal was set">
          {p.checkins.map((c) => (
            <li key={c.week} title={`${weekLabel(c.week)}: ${c.value ?? "–"}`} className={cn("rounded-md px-1.5 py-0.5 text-xs font-semibold tabular", c.met ? "bg-sage text-moss" : "bg-sand text-ink-mute")}>
              {weekLabel(c.week, { short: true })}: {c.value ?? "–"} {c.met ? "✓" : ""}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

const CUSTOM_METRICS: GoalMetric[] = ["singleUseItems", "waterBottles", "carryBags", "foodPackaging", "foodWastePerPersonG", "avoidableCount", "clothesNew", "overallScore", "foodScore", "plasticScore", "clothingScore"];

function CustomGoal() {
  const [open, setOpen] = useState(false);
  const [metric, setMetric] = useState<GoalMetric>("singleUseItems");
  const [target, setTarget] = useState(3);
  const [weeks, setWeeks] = useState(2);
  const m = METRIC_META[metric];
  const comparator = m.better === "lower" ? "lte" : "gte";
  const step = metric === "foodWastePerPersonG" ? 25 : 1;
  return (
    <section className="mt-8" aria-label="Create a custom goal">
      {!open ? (
        <Button variant="secondary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Create my own goal
        </Button>
      ) : (
        <Card className="animate-rise p-5">
          <h2 className="font-display text-xl font-semibold">Create a goal</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <label className="text-sm font-semibold">
              What to track
              <select
                value={metric}
                onChange={(e) => {
                  const v = e.target.value as GoalMetric;
                  setMetric(v);
                  setTarget(METRIC_META[v].better === "higher" ? 70 : v === "foodWastePerPersonG" ? 150 : 2);
                }}
                className="input mt-1.5 w-full font-normal"
              >
                {CUSTOM_METRICS.map((k) => (
                  <option key={k} value={k}>
                    {METRIC_META[k].label}
                  </option>
                ))}
              </select>
            </label>
            <div className="text-sm font-semibold">
              {m.better === "lower" ? "At most" : "At least"} ({m.unit})
              <div className="mt-1.5">
                <Counter size="sm" label="Target" value={target} onChange={setTarget} step={step} max={m.unit === "/ 100" ? 100 : 2000} />
              </div>
            </div>
            <div className="text-sm font-semibold">
              Check-ins in a row
              <div className="mt-1.5">
                <Counter size="sm" label="Weeks in a row" value={weeks} onChange={setWeeks} min={1} max={12} />
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button
              onClick={() => {
                const title = `${m.label}: ${comparator === "lte" ? "at most" : "at least"} ${target} ${m.unit}`;
                actions.addGoal({ title, metric, comparator, target, weeks }, "custom");
                setOpen(false);
              }}
            >
              Save goal
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}
    </section>
  );
}
