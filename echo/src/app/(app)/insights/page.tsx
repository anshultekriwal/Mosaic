"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FlaskConical, RotateCcw, Target } from "lucide-react";
import { RequireScore, IncompleteNote } from "@/components/echo";
import { Button, Card, Counter, Eyebrow, PageHeader, ProgressBar, ScoreRing, Segmented } from "@/components/ui";
import { Bars, ChartFrame, TrendChart, type SeriesDef } from "@/components/charts";
import { PLASTIC_ITEM_META } from "@/components/assess/Visuals";
import { CATEGORIES, CATEGORY_META } from "@/lib/categories";
import { weeklyTimeline } from "@/lib/history";
import { weekLabel } from "@/lib/periods";
import { calculateScore, FREQ_LABEL, INITIAL_MILESTONE, LEFTOVER_LABEL, milestoneFor, nextMilestone, perPersonFoodWaste, plasticTotal, STRETCH_MILESTONE } from "@/lib/scoring/engine";
import { PLASTIC_ITEMS, type CategoryId, type Freq5, type ScoreInputs, type ScoreResult } from "@/lib/scoring/types";
import { actions } from "@/lib/state/store";
import { cn } from "@/lib/cn";
import type { GoalTemplate } from "@/lib/recommendations";

const PLASTIC_COLORS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
const CAT_SERIES: SeriesDef[] = [
  { key: "food", label: "Food", color: CATEGORY_META.food.chart },
  { key: "plastic", label: "Plastic", color: CATEGORY_META.plastic.chart, dash: "6 3" },
  { key: "clothing", label: "Clothing", color: CATEGORY_META.clothing.chart, dash: "2 3" },
];

function changeSentence(values: (number | null)[], what: string, unit: string, lowerIsBetter = true) {
  const known = values.filter((v): v is number => v != null);
  if (known.length < 2) return `Your ${what} will show a trend after two weekly check-ins.`;
  const [a, b] = known.slice(-2);
  const r = (n: number) => (Number.isInteger(n) ? n : Math.round(n * 10) / 10);
  if (a === b) return `Your reported ${what} stayed at ${r(b)} ${unit} in your latest check-in.`;
  const dir = b < a ? "decreased" : "increased";
  const good = lowerIsBetter ? b < a : b > a;
  return `Your reported ${what} ${dir} from ${r(a)} to ${r(b)} ${unit} in your latest check-in.${good ? " Nicely done." : ""}`;
}

export default function InsightsPage() {
  return (
    <RequireScore>
      {({ state, latest, series }) => {
        const timeline = weeklyTimeline(state.records);
        const rows = timeline.map(({ week, record: r }) => ({
          label: weekLabel(week, { short: true }),
          overall: r?.result.overall ?? null,
          food: r?.result.categories.food.score ?? null,
          plastic: r?.result.categories.plastic.score ?? null,
          clothing: r?.result.categories.clothing.score ?? null,
          foodPP: r ? (perPersonFoodWaste(r.inputs) == null ? null : Math.round(perPersonFoodWaste(r.inputs)!)) : null,
          clothes90: r?.inputs.clothesNew90 ?? null,
          ...Object.fromEntries(PLASTIC_ITEMS.map((k) => [k, r?.inputs.plastic[k] ?? null])),
          plasticTotal: r ? plasticTotal(r.inputs.plastic).total : null,
        }));
        const checkins = series.filter((r) => r.source === "checkin");
        const r = latest!.result;
        return (
          <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
            <PageHeader eyebrow="Insights" title="What your data says">
              Every chart uses your own check-ins. Weeks without a check-in show as gaps, never as zeros.
            </PageHeader>
            {checkins.length === 0 && (
              <p className="mb-6 rounded-2xl bg-sage-soft p-4 text-sm">
                You have your starting point. Trends appear after your first weekly check-in. <Link href="/log?tab=checkin" className="font-semibold underline">Check in now</Link>
              </p>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              <ChartFrame
                title="Overall ECHO Score over time"
                table={{ columns: ["Week", "Overall"], rows: rows.map((d) => [d.label, d.overall]) }}
                caption={changeSentence(rows.map((d) => d.overall), "overall score", "points", false)}
              >
                <TrendChart data={rows} series={[{ key: "overall", label: "Overall", color: "#244B3B" }]} reference={{ y: INITIAL_MILESTONE, label: `Milestone ${INITIAL_MILESTONE}` }} />
              </ChartFrame>

              <ChartFrame
                title="Category scores"
                table={{ columns: ["Week", "Food", "Plastic", "Clothing"], rows: rows.map((d) => [d.label, d.food, d.plastic, d.clothing]) }}
                caption="Food and plastic each make up 35% of your overall score; clothing 30%."
              >
                <TrendChart data={rows} series={CAT_SERIES} />
              </ChartFrame>

              <ChartFrame
                title="Food thrown away, per person"
                table={{ columns: ["Week", "g per person"], rows: rows.map((d) => [d.label, d.foodPP]) }}
                caption={changeSentence(rows.map((d) => d.foodPP), "food waste", "g per person")}
              >
                <Bars data={rows} series={[{ key: "foodPP", label: "g per person", color: CATEGORY_META.food.chart }]} unit=" g" />
              </ChartFrame>

              <ChartFrame
                title="Single-use plastic, by item"
                table={{ columns: ["Week", ...PLASTIC_ITEMS.map((k) => PLASTIC_ITEM_META[k].label), "Total"], rows: rows.map((d) => [d.label, ...PLASTIC_ITEMS.map((k) => (d as Record<string, number | null | string>)[k] as number | null), d.plasticTotal]) }}
                caption={changeSentence(rows.map((d) => d.plasticTotal), "single-use plastic", "items a week")}
              >
                <Bars stacked data={rows} series={PLASTIC_ITEMS.map((k, i) => ({ key: k, label: PLASTIC_ITEM_META[k].label, color: PLASTIC_COLORS[i] }))} unit=" items" />
              </ChartFrame>

              <ChartFrame
                title="New garments, rolling 90 days"
                table={{ columns: ["Week", "New garments in the 90 days to this week"], rows: rows.map((d) => [d.label, d.clothes90]) }}
                caption={`${changeSentence(rows.map((d) => d.clothes90), "90-day clothing total", "garments")} Each point counts the 13 weeks up to that week.`}
              >
                <TrendChart data={rows} series={[{ key: "clothes90", label: "Garments", color: CATEGORY_META.clothing.chart }]} yDomain={[0, "auto"]} />
              </ChartFrame>

              <Milestones score={r.overall} />
            </div>

            <section id="breakdown" aria-labelledby="breakdown-h" className="mt-14 scroll-mt-20">
              <Eyebrow>Score contribution</Eyebrow>
              <h2 id="breakdown-h" className="mt-1 font-display text-3xl font-semibold">
                What shaped your latest score
              </h2>
              <p className="mt-2 max-w-2xl text-ink-soft">
                Each category score is a weighted sum of its indicators. The bar shows the points each indicator earned out of the points it could earn. Skipped answers are left out, and their weight is shared among the rest.
              </p>
              <div className="mt-4">
                <IncompleteNote result={r} />
              </div>
              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                {CATEGORIES.map((c) => (
                  <Breakdown key={c} cat={c} result={r} />
                ))}
              </div>
              <p className="mt-4 text-xs text-ink-mute">
                Scored with {r.algorithmVersion}. <Link href="/methodology#scoring" className="underline">Full method</Link>
              </p>
            </section>

            <Scenario base={latest!.inputs} baseResult={r} />
          </div>
        );
      }}
    </RequireScore>
  );
}

function Milestones({ score }: { score: number | null }) {
  const next = score != null ? nextMilestone(score) : null;
  return (
    <figure className="rounded-2xl bg-paper p-5 shadow-soft ring-1 ring-line/70">
      <h3 className="font-display text-lg font-semibold">Personal milestones</h3>
      <div className="mt-5 space-y-4">
        {[
          { label: "First milestone", target: INITIAL_MILESTONE },
          { label: "Stretch milestone", target: STRETCH_MILESTONE },
        ].map((m) => (
          <div key={m.target}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-semibold">
                {m.label} · {m.target}
              </span>
              <span className="tabular text-ink-soft">{score != null && score >= m.target ? "Reached" : `${Math.max(0, m.target - (score ?? 0))} to go`}</span>
            </div>
            <ProgressBar value={score ?? 0} max={m.target} label={m.label} color={score != null && score >= m.target ? "bg-sage" : "bg-forest"} />
          </div>
        ))}
      </div>
      <figcaption className="mt-5 text-sm text-ink-soft">
        {score == null ? "No overall score yet." : `You're at ${score}: ${milestoneFor(score).label}.${next ? ` ${next.min - score} more points reaches ${next.label}.` : " The top band."}`} Bands are ECHO&apos;s experimental motivational classifications, not official thresholds.
      </figcaption>
    </figure>
  );
}

function Breakdown({ cat, result }: { cat: CategoryId; result: ScoreResult }) {
  const m = CATEGORY_META[cat];
  const c = result.categories[cat];
  return (
    <Card id={`breakdown-${cat}`} className="scroll-mt-24 p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
          <m.icon className={cn("h-5 w-5", m.text)} aria-hidden /> {m.label}
        </h3>
        <span className="font-display text-2xl font-semibold tabular">{c.score ?? "–"}</span>
      </div>
      <ul className="mt-4 space-y-4">
        {c.indicators.map((i) => {
          const possible = i.effectiveWeight * 100;
          return (
            <li key={i.id}>
              <div className="flex justify-between gap-2 text-sm">
                <span className="font-semibold">{i.label}</span>
                <span className="shrink-0 tabular text-ink-soft">{i.points == null ? (i.status === "not_applicable" ? "n/a" : "skipped") : `${i.points.toFixed(1)} / ${possible.toFixed(1)}`}</span>
              </div>
              <div className="mt-1 h-2.5 rounded-full bg-sand" aria-hidden>
                {i.points != null && (
                  <div className="relative h-2.5 rounded-full" style={{ width: `${possible}%`, background: "#EAE4D3" }}>
                    <div className="h-2.5 rounded-full" style={{ width: `${i.score}%`, background: m.chart }} />
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-ink-mute">
                {i.value} · weight {Math.round(i.weight * 100)}%{i.score != null && ` · indicator score ${Math.round(i.score)}`}
              </p>
              {i.note && <p className="mt-1 text-xs text-ink-soft">{i.note}</p>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* --------------------------- Scenario planner --------------------------- */

function Scenario({ base, baseResult }: { base: ScoreInputs; baseResult: ScoreResult }) {
  const [sim, setSim] = useState<ScoreInputs>(base);
  const [saved, setSaved] = useState(0);
  const router = useRouter();
  const res = useMemo(() => calculateScore(sim), [sim]);
  const changed = JSON.stringify(sim) !== JSON.stringify(base);
  const hh = base.householdSize ?? 1;
  const setP = (k: keyof ScoreInputs["plastic"], v: number) => setSim((s) => ({ ...s, plastic: { ...s.plastic, [k]: v } }));

  const goals = (): GoalTemplate[] => {
    const g: GoalTemplate[] = [];
    const bp = perPersonFoodWaste(base);
    const sp = perPersonFoodWaste(sim);
    if (sp != null && bp != null && sp < bp) g.push({ title: `Keep food waste to ${Math.round(sp)} g per person a week`, metric: "foodWastePerPersonG", comparator: "lte", target: Math.round(sp), weeks: 2 });
    const bt = plasticTotal(base.plastic).total;
    const st = plasticTotal(sim.plastic).total;
    if (st != null && bt != null && st < bt) g.push({ title: `Use ${st} or fewer single-use plastic items a week`, metric: "singleUseItems", comparator: "lte", target: st, weeks: 2 });
    if (sim.clothesNew90 != null && base.clothesNew90 != null && sim.clothesNew90 < base.clothesNew90) g.push({ title: "No new garments for 4 weeks", metric: "clothesNew", comparator: "lte", target: 0, weeks: 4 });
    if (!g.length && res.overall != null && baseResult.overall != null && res.overall > baseResult.overall)
      g.push({ title: `Reach an ECHO Score of ${res.overall}`, metric: "overallScore", comparator: "gte", target: res.overall, weeks: 1 });
    return g;
  };

  return (
    <section aria-labelledby="sim-h" className="mt-14 rounded-3xl bg-paper p-6 shadow-soft ring-1 ring-line md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4DB] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#6B4A00]">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden /> Simulation
          </p>
          <h2 id="sim-h" className="mt-3 font-display text-3xl font-semibold">
            What if I changed this?
          </h2>
          <p className="mt-1 max-w-2xl text-ink-soft">Try changes and see the score they would give, calculated by the same engine. This is a what-if, not logged behaviour, and it doesn&apos;t change your history.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setSim(base)} disabled={!changed}>
          <RotateCcw className="h-4 w-4" /> Reset
        </Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-7">
          <fieldset>
            <legend className="mb-3 font-semibold text-[#9A4A28]">Food</legend>
            <label className="block text-sm">
              Household food waste a week: <strong className="tabular">{sim.foodWasteHouseholdG ?? "–"} g</strong>{" "}
              <span className="text-ink-mute">(≈ {sim.foodWasteHouseholdG == null ? "–" : Math.round(sim.foodWasteHouseholdG / hh)} g per person)</span>
              <input type="range" min={0} max={3000} step={50} value={sim.foodWasteHouseholdG ?? 0} onChange={(e) => setSim((s) => ({ ...s, foodWasteHouseholdG: Number(e.target.value) }))} className="mt-2 w-full" />
            </label>
            <div className="mt-4 flex flex-wrap items-center gap-6">
              <div>
                <p className="mb-1 text-sm">Times edible food is thrown away</p>
                <Counter size="sm" label="Times edible food is thrown away" value={sim.avoidableWastePerWeek == null ? null : Math.round(sim.avoidableWastePerWeek * 10) / 10} onChange={(v) => setSim((s) => ({ ...s, avoidableWastePerWeek: Math.max(0, Math.round(v)) }))} max={14} />
              </div>
              <div>
                <p className="mb-1 text-sm">Leftovers</p>
                <Segmented size="sm" label="Leftovers" value={sim.leftovers} onChange={(v) => setSim((s) => ({ ...s, leftovers: v }))} options={(Object.keys(LEFTOVER_LABEL) as (keyof typeof LEFTOVER_LABEL)[]).map((k) => ({ value: k, label: LEFTOVER_LABEL[k] }))} />
              </div>
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 font-semibold text-[#0F5A8E]">Plastic, items per week</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {PLASTIC_ITEMS.map((k) => (
                <div key={k} className="flex items-center justify-between gap-2 text-sm">
                  <span>{PLASTIC_ITEM_META[k].label}</span>
                  <Counter size="sm" label={PLASTIC_ITEM_META[k].label} value={sim.plastic[k]} onChange={(v) => setP(k, v)} max={40} />
                </div>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 font-semibold text-[#7E4482]">Clothing</legend>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="mb-1 text-sm">New garments in 90 days</p>
                <Counter size="sm" label="New garments in 90 days" value={sim.clothesNew90 == null ? null : Math.round(sim.clothesNew90)} onChange={(v) => setSim((s) => ({ ...s, clothesNew90: v }))} max={30} />
              </div>
              <div>
                <p className="mb-1 text-sm">Repair and rewear</p>
                <Segmented<Freq5> size="sm" label="Repair" value={sim.repair} onChange={(v) => setSim((s) => ({ ...s, repair: v }))} options={(Object.keys(FREQ_LABEL) as Freq5[]).map((k) => ({ value: k, label: FREQ_LABEL[k] }))} />
              </div>
            </div>
          </fieldset>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card className="bg-sand/50 p-6 text-center">
            <p className="text-sm font-semibold text-ink-soft">Simulated ECHO Score</p>
            <div className="mt-3 flex items-center justify-center gap-5">
              <div className="opacity-60">
                <ScoreRing score={baseResult.overall} size={90} stroke={8} animate={false} label="Current score" sublabel="now" />
              </div>
              <span aria-hidden className="text-2xl text-ink-mute">→</span>
              <ScoreRing score={res.overall} size={140} stroke={12} color="#B85A33" animate={false} label="Simulated score" sublabel="what if" />
            </div>
            <ul className="mt-5 space-y-1.5 text-sm">
              {CATEGORIES.map((c) => {
                const a = baseResult.categories[c].score;
                const b = res.categories[c].score;
                const dlt = a != null && b != null ? b - a : 0;
                return (
                  <li key={c} className="flex justify-between">
                    <span>{CATEGORY_META[c].label}</span>
                    <span className="tabular">
                      {a ?? "–"} → <strong>{b ?? "–"}</strong>{" "}
                      {dlt !== 0 && <span className={dlt > 0 ? "text-[#2B5A3C]" : "text-[#8A3F20]"}>({dlt > 0 ? "+" : ""}{dlt})</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Button
              className="mt-6 w-full"
              disabled={!changed || goals().length === 0}
              onClick={() => {
                const g = goals();
                g.forEach((x) => actions.addGoal(x, "scenario"));
                setSaved(g.length);
                setTimeout(() => router.push("/goals"), 600);
              }}
            >
              <Target className="h-4 w-4" /> {saved ? `${saved} goal(s) created` : "Turn this into a goal"}
            </Button>
            <p className="mt-2 text-xs text-ink-mute">Goals are checked against your real weekly check-ins.</p>
          </Card>
        </div>
      </div>
    </section>
  );
}
