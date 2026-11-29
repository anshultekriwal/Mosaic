"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, FlaskConical, Footprints, RotateCcw, Target } from "lucide-react";
import { RequireScore, IncompleteNote } from "@/components/echo";
import { Button, Card, Counter, Eyebrow, PageHeader, ProgressBar, ScoreRing, Segmented } from "@/components/ui";
import { Bars, ChartFrame, TrendChart, type SeriesDef } from "@/components/charts";
import { PLASTIC_LABEL } from "../log/LogPage";
import { CATEGORIES, CATEGORY_META } from "@/lib/categories";
import { weeklyTimeline } from "@/lib/history";
import { weekLabel, weekStart } from "@/lib/periods";
import {
  calculateScore,
  DISPOSAL_LABEL,
  END_OF_USE_LABEL,
  FREQ_LABEL,
  INITIAL_MILESTONE,
  LEFTOVER_LABEL,
  milestoneFor,
  nextMilestone,
  perPersonFoodWaste,
  plasticTotal,
  STRETCH_MILESTONE,
} from "@/lib/scoring/engine";
import { PLASTIC_ITEMS, REUSABLE_KINDS, type CategoryId, type Freq5, type ScoreInputs, type ScoreResult } from "@/lib/scoring/types";
import { actions } from "@/lib/state/store";
import { categoryAdvice, CAT_NAME, glance, interpretations, lowestCategory } from "@/lib/summary";
import { cn } from "@/lib/cn";
import type { GoalTemplate, Recommendation } from "@/lib/recommendations";
import type { ScoreRecord } from "@/lib/state/types";

const PLASTIC_COLORS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
const CAT_SERIES: SeriesDef[] = [
  { key: "food", label: "Food", color: CATEGORY_META.food.chart },
  { key: "plastic", label: "Plastic", color: CATEGORY_META.plastic.chart, dash: "6 3" },
  { key: "clothing", label: "Clothing", color: CATEGORY_META.clothing.chart, dash: "2 3" },
];

type Row = Record<string, string | number | null>;

function rowFor(label: string, r: ScoreRecord | null): Row {
  const pp = r ? perPersonFoodWaste(r.inputs) : null;
  return {
    label,
    overall: r?.result.overall ?? null,
    food: r?.result.categories.food.score ?? null,
    plastic: r?.result.categories.plastic.score ?? null,
    clothing: r?.result.categories.clothing.score ?? null,
    foodPP: pp == null ? null : Math.round(pp),
    clothes90: r?.inputs.clothesNew90 ?? null,
    ...Object.fromEntries(PLASTIC_ITEMS.map((k) => [k, r?.inputs.plastic[k] ?? null])),
    plasticTotal: r ? plasticTotal(r.inputs.plastic).total : null,
  };
}

/** Monthly view: the average of each month's weekly values (weeks without a check-in are left out). */
function monthly(timeline: { week: string; record: ScoreRecord | null }[]): Row[] {
  const groups = new Map<string, ScoreRecord[]>();
  for (const { week, record } of timeline) {
    const d = weekStart(week);
    const key = d.toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
    if (!groups.has(key)) groups.set(key, []);
    if (record) groups.get(key)!.push(record);
  }
  return [...groups.entries()].map(([label, recs]) => {
    const rows = recs.map((r) => rowFor(label, r));
    const keys = Object.keys(rowFor(label, null)).filter((k) => k !== "label");
    const out: Row = { label };
    for (const k of keys) {
      const vals = rows.map((x) => x[k]).filter((v): v is number => typeof v === "number");
      out[k] = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : null;
    }
    return out;
  });
}

export default function InsightsPage() {
  const [period, setPeriod] = useState<"week" | "month">("week");
  return (
    <RequireScore>
      {({ state, latest, series, recs }) => {
        const timeline = weeklyTimeline(state.records);
        const rows = period === "week" ? timeline.map(({ week, record }) => rowFor(weekLabel(week, { short: true }), record)) : monthly(timeline);
        const gaps = timeline.filter((t) => !t.record).map((t) => weekLabel(t.week, { short: true }));
        const gapNote = period === "week" && gaps.length ? ` Gaps mark weeks with no check-in recorded (${gaps.join(", ")}).` : "";
        const r = latest!.result;
        const g = glance(series);
        const why = interpretations(series);
        const low = lowestCategory(latest!);
        const nextRec = low ? recs.find((x) => x.category === low) ?? null : null;
        const advice = categoryAdvice(latest!);
        const isDemo = state.mode === "demo";

        return (
          <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
            <PageHeader
              eyebrow="My ECHO Score · Insights"
              title="What your data says"
              actions={
                <Segmented
                  label="Show by"
                  value={period}
                  onChange={setPeriod}
                  options={[
                    { value: "week", label: "Weekly" },
                    { value: "month", label: "Monthly" },
                  ]}
                />
              }
            >
              Every chart uses your own check-ins.{" "}
              <Link href="/methodology" className="inline-flex items-center gap-1 text-base font-semibold text-forest underline underline-offset-2">
                <BookOpen className="h-4 w-4" aria-hidden /> ECHO scores are experimental, not validated environmental footprints
              </Link>
            </PageHeader>

            {/* At a glance */}
            <section aria-labelledby="glance-h" className="mb-8">
              <Card className="p-6">
                <h2 id="glance-h" className="font-display text-2xl font-semibold">
                  Your progress at a glance
                </h2>
                <dl className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {g.map((x) => (
                    <div key={x.key}>
                      <dd className={cn("font-display text-4xl font-semibold tabular", x.tone === "good" ? "text-[#2B6B3C]" : x.tone === "watch" ? "text-[#8A3F20]" : "text-ink")}>{x.value}</dd>
                      <dt className="mt-1 font-semibold">{x.label}</dt>
                      <dd className="text-sm text-ink-soft">{x.detail}</dd>
                    </div>
                  ))}
                </dl>
                {isDemo && <p className="mt-5 text-xs text-ink-mute">Insights based on the fictional demo profile.</p>}
              </Card>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <ChartFrame
                title="Overall ECHO Score over time"
                table={{ columns: ["Period", "Overall"], rows: rows.map((d) => [d.label as string, d.overall as number | null]) }}
                caption={
                  <>
                    <strong className="text-ink">{why.overall}</strong> Score out of 100.{gapNote}
                  </>
                }
              >
                <TrendChart data={rows} series={[{ key: "overall", label: "Overall", color: "#244B3B" }]} reference={{ y: INITIAL_MILESTONE, label: `Milestone ${INITIAL_MILESTONE}` }} />
              </ChartFrame>

              <ChartFrame
                id="categories"
                title="Category scores"
                table={{ columns: ["Period", "Food", "Plastic", "Clothing"], rows: rows.map((d) => [d.label as string, d.food as number | null, d.plastic as number | null, d.clothing as number | null]) }}
                caption={
                  <>
                    <strong className="text-ink">{why.categories}</strong> Food and plastic each make up 35% of your overall score; clothing 30%.
                  </>
                }
              >
                <TrendChart data={rows} series={CAT_SERIES} />
              </ChartFrame>
            </div>

            {/* Category cards */}
            <section aria-labelledby="catcards-h" className="mt-6">
              <Card className="p-6">
                <h2 id="catcards-h" className="font-display text-xl font-semibold">
                  Your category breakdown
                </h2>
                <ul className="mt-4 divide-y divide-line">
                  {CATEGORIES.map((c) => {
                    const s = r.categories[c].score;
                    return (
                      <li key={c} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between">
                          <span className="font-semibold">{CAT_NAME[c]}</span>
                          <span className="font-display text-2xl font-semibold tabular">{s ?? "–"}/100</span>
                        </div>
                        <ProgressBar className="mt-2 h-2.5" value={s ?? 0} label={`${CAT_NAME[c]} score`} color="bg-[#4E8A5E]" />
                        <p className="mt-2 text-sm text-ink-soft">{advice[c]}</p>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>

            {/* Next step */}
            {nextRec && low && <NextStep rec={nextRec} low={low} />}

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <ChartFrame
                id="food-chart"
                title="Food thrown away, per person"
                table={{ columns: ["Period", "g per person per week"], rows: rows.map((d) => [d.label as string, d.foodPP as number | null]) }}
                caption={
                  <>
                    <strong className="text-ink">{why.food}</strong> Measured in grams per person per week (household waste ÷ household size).{gapNote}
                  </>
                }
              >
                <Bars data={rows} series={[{ key: "foodPP", label: "g per person", color: CATEGORY_META.food.chart }]} unit=" g" />
              </ChartFrame>

              <ChartFrame
                id="plastic-chart"
                title="Single-use plastic, by item"
                table={{
                  columns: ["Period", ...PLASTIC_ITEMS.map((k) => PLASTIC_LABEL[k].label), "Total"],
                  rows: rows.map((d) => [d.label as string, ...PLASTIC_ITEMS.map((k) => d[k] as number | null), d.plasticTotal as number | null]),
                }}
                caption={
                  <>
                    <strong className="text-ink">{why.plastic}</strong> Counted as items per week.{gapNote}
                  </>
                }
              >
                <Bars stacked data={rows} series={PLASTIC_ITEMS.map((k, i) => ({ key: k, label: PLASTIC_LABEL[k].label, color: PLASTIC_COLORS[i] }))} unit=" items" />
              </ChartFrame>

              <ChartFrame
                id="clothing-chart"
                title="New garments, rolling 90 days"
                table={{ columns: ["Period", "New garments in the 90 days to this point"], rows: rows.map((d) => [d.label as string, d.clothes90 as number | null]) }}
                caption={
                  <>
                    <strong className="text-ink">{why.clothing}</strong> Measured over a rolling 90-day period: each point counts the 13 weeks up to that week.
                  </>
                }
              >
                <TrendChart data={rows} series={[{ key: "clothes90", label: "Garments", color: CATEGORY_META.clothing.chart }]} yDomain={[0, "auto"]} />
              </ChartFrame>

              <Milestones score={r.overall} />
            </div>

            <CurrentHabits inputs={latest!.inputs} />

            <section id="breakdown" aria-labelledby="breakdown-h" className="mt-14 scroll-mt-28">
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
            </section>

            <Scenario base={latest!.inputs} baseResult={r} />
          </div>
        );
      }}
    </RequireScore>
  );
}

function NextStep({ rec, low }: { rec: Recommendation; low: CategoryId }) {
  const [added, setAdded] = useState(false);
  return (
    <section aria-labelledby="next-h" className="mt-6">
      <Card className="flex flex-col gap-5 bg-sage-soft p-6 ring-sage md:flex-row md:items-center">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-sage text-moss">
          <Footprints className="h-6 w-6" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-moss">What could you work on next? · Your next small step</p>
          <h2 id="next-h" className="mt-1 font-display text-2xl font-semibold">
            {rec.title}
          </h2>
          <p className="mt-1 text-ink-soft">{rec.how.map((h) => (/[.?!]$/.test(h) ? h : `${h}.`)).join(" ")}</p>
          <p className="mt-2 text-sm text-ink-mute">Suggested because {CAT_NAME[low].toLowerCase()} is currently your lowest-scoring category.</p>
        </div>
        <div className="flex flex-col gap-2">
          {rec.goal && (
            <Button
              onClick={() => {
                actions.addGoal(rec.goal!, "recommendation");
                setAdded(true);
              }}
              disabled={added}
            >
              <Target className="h-4 w-4" /> {added ? "Goal Set" : "Make It A Goal"}
            </Button>
          )}
          <Link href="/actions" className="text-center text-sm font-semibold text-forest underline underline-offset-2">
            More suggestions
          </Link>
        </div>
      </Card>
    </section>
  );
}

function CurrentHabits({ inputs }: { inputs: ScoreInputs }) {
  const reuse = REUSABLE_KINDS.map((k) => inputs.reusables[k]).filter((x): x is Freq5 => x != null && x !== "na");
  const cards: { area: string; title: string; value: string; href: string; chart: string }[] = [
    { area: "Food", title: "Leftovers", value: inputs.leftovers ? LEFTOVER_LABEL[inputs.leftovers] : "Not answered", href: "#food-chart", chart: "Food waste chart" },
    { area: "Food", title: "Meal planning", value: inputs.planning ? FREQ_LABEL[inputs.planning] : "Not answered", href: "#food-chart", chart: "Food waste chart" },
    { area: "Plastic", title: "Plastic disposal", value: inputs.disposal ? DISPOSAL_LABEL[inputs.disposal] : "Not answered", href: "#plastic-chart", chart: "Plastic chart" },
    { area: "Plastic", title: "Using reusables", value: reuse.length ? `${reuse.filter((x) => x === "always" || x === "often").length} of ${reuse.length} situations, often or always` : "Not answered", href: "#plastic-chart", chart: "Plastic chart" },
    { area: "Clothing", title: "Repair and rewear", value: inputs.repair ? FREQ_LABEL[inputs.repair] : "Not answered", href: "#clothing-chart", chart: "Clothing chart" },
    { area: "Clothing", title: "Clothes you stop wearing", value: inputs.endOfUse ? END_OF_USE_LABEL[inputs.endOfUse] : "Not answered", href: "#clothing-chart", chart: "Clothing chart" },
  ];
  return (
    <section aria-labelledby="habits-h" className="mt-10">
      <h2 id="habits-h" className="font-display text-2xl font-semibold">
        Your current habits
      </h2>
      <p className="mt-1 text-sm text-ink-soft">From your latest check-in. Each habit links to the chart it affects.</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.title}>
            <Card className="flex h-full flex-col p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-mute">{c.area}</p>
              <p className="mt-1 font-semibold">{c.title}</p>
              <p className="text-sm text-ink-soft">{c.value}</p>
              <a href={c.href} className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-forest hover:underline">
                {c.chart} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Milestones({ score }: { score: number | null }) {
  const next = score != null ? nextMilestone(score) : null;
  return (
    <figure className="rounded-2xl bg-paper p-5 shadow-soft ring-1 ring-line/70">
      <h3 className="font-display text-lg font-semibold">Personal milestones</h3>
      <div className="mt-5 space-y-4">
        {[
          { label: "First milestone", target: INITIAL_MILESTONE, what: "Conscious Choices: a solid set of everyday habits" },
          { label: "Stretch milestone", target: STRETCH_MILESTONE, what: "Strong Habits: consistently low waste across categories" },
        ].map((m) => (
          <div key={m.target}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-semibold">
                {m.label} · {m.target}
              </span>
              <span className="tabular text-ink-soft">{score != null && score >= m.target ? "Reached" : `${Math.max(0, m.target - (score ?? 0))} to go`}</span>
            </div>
            <ProgressBar value={score ?? 0} max={m.target} label={m.label} color={score != null && score >= m.target ? "bg-[#5E8D52]" : "bg-forest"} />
            <p className="mt-1 text-xs text-ink-mute">{m.what}</p>
          </div>
        ))}
      </div>
      <figcaption className="mt-5 text-sm text-ink-soft">
        {score == null ? "No overall score yet." : `You're at ${score}: ${milestoneFor(score).label}.${next ? ` ${next.min - score} more points reaches ${next.label}.` : " The top band."}`}{" "}
        <strong className="text-ink">What these mean:</strong> 70 and 85 are motivational bands created by ECHO to mark steady progress. They are not scientific sustainability thresholds.
      </figcaption>
    </figure>
  );
}

function Breakdown({ cat, result }: { cat: CategoryId; result: ScoreResult }) {
  const m = CATEGORY_META[cat];
  const c = result.categories[cat];
  return (
    <Card id={`breakdown-${cat}`} className="scroll-mt-28 p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
          <m.icon className="h-5 w-5 text-ink-mute" aria-hidden /> {m.label}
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
                  <div className="relative h-2.5 rounded-full" style={{ width: `${possible}%`, background: "#E3EFDC" }}>
                    <div className="h-2.5 rounded-full" style={{ width: `${i.score}%`, background: "#4E8A5E" }} />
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

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl bg-ivory p-5 ring-1 ring-line">
      <legend className="px-1 font-display text-lg font-semibold">{title}</legend>
      <div className="space-y-4">{children}</div>
    </fieldset>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
    </div>
  );
}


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

  const sel = (value: string | null, onChange: (v: string) => void, options: [string, string][], label: string) => (
    <select aria-label={label} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="input w-auto min-w-48 py-1.5 text-sm">
      {value == null && <option value="">Not answered</option>}
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );

  return (
    <section aria-labelledby="sim-h" className="mt-14 rounded-3xl bg-paper p-6 shadow-soft ring-1 ring-line md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-moss">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden /> Simulation
          </p>
          <h2 id="sim-h" className="mt-3 font-display text-3xl font-semibold">
            What if I changed this?
          </h2>
          <p className="mt-1 max-w-2xl text-ink-soft">Try changes and see the score they would give, calculated by the same engine. This is a what-if, not logged behaviour, and it doesn&apos;t change your history.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setSim(base)} disabled={!changed}>
          <RotateCcw className="h-4 w-4" /> Reset
        </Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-5 md:grid-cols-2">
          <Panel title="Food">
            <div className="text-sm">
              <div className="flex justify-between font-semibold">
                <span>Household food waste a week</span>
                <span className="tabular">{sim.foodWasteHouseholdG ?? "–"} g</span>
              </div>
              <input type="range" aria-label="Household food waste a week" min={0} max={3000} step={50} value={sim.foodWasteHouseholdG ?? 0} onChange={(e) => setSim((s) => ({ ...s, foodWasteHouseholdG: Number(e.target.value) }))} className="mt-2 w-full" />
              <p className="text-xs text-ink-mute">≈ {sim.foodWasteHouseholdG == null ? "–" : Math.round(sim.foodWasteHouseholdG / hh)} g per person</p>
            </div>
            <Field label="Times edible food is thrown away">
              <Counter size="sm" label="Times edible food is thrown away" value={sim.avoidableWastePerWeek == null ? null : Math.round(sim.avoidableWastePerWeek * 10) / 10} onChange={(v) => setSim((s) => ({ ...s, avoidableWastePerWeek: Math.max(0, Math.round(v)) }))} max={14} />
            </Field>
            <Field label="Leftovers">{sel(sim.leftovers, (v) => setSim((s) => ({ ...s, leftovers: v as ScoreInputs["leftovers"] })), Object.entries(LEFTOVER_LABEL), "Leftovers")}</Field>
          </Panel>
          <Panel title="Clothing">
            <Field label="New garments in 90 days">
              <Counter size="sm" label="New garments in 90 days" value={sim.clothesNew90 == null ? null : Math.round(sim.clothesNew90)} onChange={(v) => setSim((s) => ({ ...s, clothesNew90: v }))} max={30} />
            </Field>
            <Field label="Repair and rewear">{sel(sim.repair, (v) => setSim((s) => ({ ...s, repair: v as Freq5 })), Object.entries(FREQ_LABEL), "Repair and rewear")}</Field>
          </Panel>
          <div className="md:col-span-2">
            <Panel title="Plastic, items per week">
              <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {PLASTIC_ITEMS.map((k) => (
                  <Field key={k} label={PLASTIC_LABEL[k].label}>
                    <Counter size="sm" label={PLASTIC_LABEL[k].label} value={sim.plastic[k]} onChange={(v) => setP(k, v)} max={40} />
                  </Field>
                ))}
              </div>
            </Panel>
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6 text-center">
            <p className="text-sm font-semibold text-ink-soft">Simulated ECHO Score</p>
            <div className="mt-3 flex items-center justify-center gap-5">
              <div className="opacity-60">
                <ScoreRing score={baseResult.overall} size={90} stroke={8} animate={false} label="Current score" sublabel="now" />
              </div>
              <span aria-hidden className="text-2xl text-ink-mute">→</span>
              <ScoreRing score={res.overall} size={140} stroke={12} color="#4E8A5E" animate={false} label="Simulated score" sublabel="what if" />
            </div>
            <table className="mt-5 w-full text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-[0.1em] text-ink-mute">
                  <th className="pb-1 text-left font-semibold">Category</th>
                  <th className="pb-1 text-right font-semibold">Now</th>
                  <th className="pb-1 text-right font-semibold">What if</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {CATEGORIES.map((c) => {
                  const a = baseResult.categories[c].score;
                  const b = res.categories[c].score;
                  const dlt = a != null && b != null ? b - a : 0;
                  return (
                    <tr key={c}>
                      <td className="py-1.5 text-left">{CATEGORY_META[c].label}</td>
                      <td className="py-1.5 text-right tabular">{a ?? "–"}</td>
                      <td className="py-1.5 text-right tabular font-semibold">
                        {b ?? "–"} {dlt !== 0 && <span className={dlt > 0 ? "text-[#2B6B3C]" : "text-[#8A3F20]"}>({dlt > 0 ? "+" : ""}{dlt})</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
              <Target className="h-4 w-4" /> {saved ? `${saved} Goal(s) Created` : "Turn This Into A Goal"}
            </Button>
            <p className="mt-2 text-xs text-ink-mute">Goals are checked against your real weekly check-ins.</p>
          </Card>
        </div>
      </div>
    </section>
  );
}
