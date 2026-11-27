"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BellRing, CalendarCheck, Flame, Lock, Sparkles, Target } from "lucide-react";
import { RequireScore, CategoryCard, IncompleteNote, RecommendationCard } from "@/components/echo";
import { Card, Delta, Eyebrow, LinkButton, PageHeader, ProgressBar, ScoreRing, Segmented } from "@/components/ui";
import { ChartFrame, TrendChart, type SeriesDef } from "@/components/charts";
import { FoodContainer, PlasticCollection, WardrobeRail } from "@/components/assess/Visuals";
import { CATEGORIES, CATEGORY_META } from "@/lib/categories";
import { INITIAL_MILESTONE, milestoneFor, nextMilestone, perPersonFoodWaste, plasticTotal } from "@/lib/scoring/engine";
import { weekLabel } from "@/lib/periods";
import { weeklyTimeline } from "@/lib/history";
import { METRIC_META } from "@/lib/goals";
import { LEARN_CARDS } from "@/lib/content/learn";
import { NATIONAL_STATS } from "@/lib/content/india";

const OVERALL: SeriesDef = { key: "overall", label: "Overall", color: "#244B3B" };
const CAT_SERIES: Record<string, SeriesDef> = {
  food: { key: "food", label: "Food", color: CATEGORY_META.food.chart },
  plastic: { key: "plastic", label: "Plastic", color: CATEGORY_META.plastic.chart, dash: "6 3" },
  clothing: { key: "clothing", label: "Clothing", color: CATEGORY_META.clothing.chart, dash: "2 3" },
};

export default function ImpactPage() {
  const [filter, setFilter] = useState<"overall" | "all" | "food" | "plastic" | "clothing">("overall");
  return (
    <RequireScore>
      {({ latest, previous, series, top, goals, streak, state, checkedInThisWeek, points }) => {
        const r = latest!.result;
        const score = r.overall;
        const delta = score != null && previous?.result.overall != null ? score - previous.result.overall : null;
        const ms = score != null ? milestoneFor(score) : null;
        const next = score != null ? nextMilestone(score) : null;
        const lastCheckin = [...series].reverse().find((x) => x.source === "checkin");
        const featuredGoal = goals.find((g) => g.status === "active");
        const pp = perPersonFoodWaste(latest!.inputs);
        const pt = plasticTotal(latest!.inputs.plastic);
        const chartData = weeklyTimeline(state.records).map(({ week, record: x }) => ({
          label: weekLabel(week, { short: true }),
          overall: x?.result.overall ?? null,
          food: x?.result.categories.food.score ?? null,
          plastic: x?.result.categories.plastic.score ?? null,
          clothing: x?.result.categories.clothing.score ?? null,
        }));
        const shown = filter === "overall" ? [OVERALL] : filter === "all" ? [OVERALL, ...Object.values(CAT_SERIES)] : [CAT_SERIES[filter]];
        const fact = factOfTheWeek(latest!.week);
        const trend = (c: (typeof CATEGORIES)[number]) => {
          const a = r.categories[c].score;
          const b = previous?.result.categories[c].score;
          return a != null && b != null ? a - b : null;
        };

        return (
          <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
            <PageHeader
              eyebrow={new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
              title={<>{state.profile?.nickname ? `Hello, ${state.profile.nickname}.` : "Your ECHO."}</>}
              actions={
                <>
                  <LinkButton href="/log?tab=checkin">
                    <CalendarCheck className="h-4 w-4" /> {checkedInThisWeek ? "Edit this week" : "Weekly check-in"}
                  </LinkButton>
                  <LinkButton href="/log" variant="secondary">
                    Quick log
                  </LinkButton>
                </>
              }
            >
              Here&apos;s what your recent choices add up to.
            </PageHeader>

            {state.profile?.weeklyReminder && !checkedInThisWeek && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sage-soft px-5 py-4 ring-1 ring-sage" role="status">
                <p className="flex items-center gap-2 font-medium">
                  <BellRing className="h-5 w-5 text-forest" aria-hidden /> This week&apos;s check-in is waiting. It takes about 90 seconds.
                </p>
                <LinkButton href="/log?tab=checkin" size="sm">
                  Check in now
                </LinkButton>
              </div>
            )}

            {/* A: overview */}
            <section aria-labelledby="overview-h" className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
              <h2 id="overview-h" className="sr-only">
                Overview
              </h2>
              <Card className="relative overflow-hidden bg-moss p-6 text-ivory ring-0 md:p-8">
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                  <ScoreRing score={score} size={190} stroke={14} color="#B9D9AF" dark label="Overall ECHO Score" sublabel="ECHO Score" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {ms && <span className="font-display text-2xl font-semibold text-sage">{ms.label}</span>}
                      {delta != null ? <Delta value={delta} /> : <span className="rounded-full bg-ivory/10 px-2 py-0.5 text-xs">Starting point</span>}
                    </div>
                    <p className="mt-2 text-sm text-ivory/75">{delta != null ? `Change since ${weekLabel(previous!.week, { short: true })}.` : "Check in next week to see your first change."}</p>
                    {next && score != null && (
                      <div className="mt-5">
                        <div className="mb-1.5 flex justify-between text-xs text-ivory/75">
                          <span>Next milestone: {next.label}</span>
                          <span className="tabular">
                            {score} / {next.min}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-ivory/15">
                          <div className="h-2 rounded-full bg-sage transition-[width] duration-700" style={{ width: `${(score / next.min) * 100}%` }} />
                        </div>
                      </div>
                    )}
                    <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <dt className="text-ivory/60">Last check-in</dt>
                        <dd className="font-semibold">{lastCheckin ? weekLabel(lastCheckin.week, { short: true }) : "None yet"}</dd>
                      </div>
                      <div>
                        <dt className="text-ivory/60">Streak</dt>
                        <dd className="flex items-center gap-1 font-semibold">
                          <Flame className="h-4 w-4 text-terracotta" aria-hidden /> {streak} wk
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ivory/60">Ripple Points</dt>
                        <dd className="font-semibold">
                          <Link href="/rewards" className="underline decoration-ivory/30 underline-offset-2">
                            {points}
                          </Link>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
                <p className="mt-5 text-[0.7rem] text-ivory/50">Milestones are ECHO&apos;s experimental motivational bands. First milestone {INITIAL_MILESTONE}, stretch 85.</p>
              </Card>

              {/* D (featured goal) */}
              <Card className="flex flex-col p-6">
                <Eyebrow>This week&apos;s goal</Eyebrow>
                {featuredGoal ? (
                  <>
                    <h3 className="mt-2 font-display text-2xl font-semibold">{featuredGoal.goal.title}</h3>
                    <p className="mt-1 text-sm text-ink-soft">
                      {METRIC_META[featuredGoal.goal.metric].label}: {featuredGoal.goal.comparator === "lte" ? "at most" : "at least"} {featuredGoal.goal.target} {METRIC_META[featuredGoal.goal.metric].unit}, for {featuredGoal.goal.weeks} check-ins in a row.
                    </p>
                    <div className="mt-5">
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span>
                          Latest: <strong className="tabular">{featuredGoal.latestValue ?? "–"}</strong>
                        </span>
                        <span className="tabular">
                          {featuredGoal.currentRun} / {featuredGoal.goal.weeks} weeks
                        </span>
                      </div>
                      <ProgressBar value={featuredGoal.currentRun} max={featuredGoal.goal.weeks} label="Goal progress" color="bg-sage" />
                    </div>
                    <LinkButton href="/goals" variant="ghost" className="mt-auto self-start px-0 pt-4">
                      All goals <ArrowRight className="h-4 w-4" />
                    </LinkButton>
                  </>
                ) : (
                  <>
                    <h3 className="mt-2 font-display text-2xl font-semibold">No active goal yet</h3>
                    <p className="mt-1 text-sm text-ink-soft">Pick one small, measurable change. ECHO checks it against your weekly check-ins.</p>
                    <LinkButton href="/actions" className="mt-auto self-start" variant="secondary">
                      <Target className="h-4 w-4" /> Choose a goal
                    </LinkButton>
                  </>
                )}
              </Card>
            </section>

            <div className="mt-4">
              <IncompleteNote result={r} />
            </div>

            {/* B: categories */}
            <section aria-labelledby="cats-h" className="mt-10">
              <h2 id="cats-h" className="mb-4 font-display text-2xl font-semibold">
                Your impact by category
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {CATEGORIES.map((c) => (
                  <CategoryCard key={c} cat={c} result={r} trend={trend(c)} detailed={false} />
                ))}
              </div>
            </section>

            {/* C: quantities */}
            <section aria-labelledby="qty-h" className="mt-10">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <h2 id="qty-h" className="font-display text-2xl font-semibold">
                  My consumption and waste
                </h2>
                <p className="text-sm text-ink-mute">{latest!.source === "baseline" ? "From your assessment: a typical week" : `Reported for the week of ${weekLabel(latest!.week)}`}</p>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                <Card className="p-5">
                  <p className="text-sm font-semibold text-[#9A4A28]">Food thrown away</p>
                  <p className="mt-1 font-display text-4xl font-semibold tabular">
                    {pp == null ? "–" : Math.round(pp)}
                    <span className="ml-1 font-sans text-base font-medium text-ink-mute">g / person / week</span>
                  </p>
                  <p className="text-sm text-ink-soft">{latest!.inputs.foodWasteHouseholdG == null ? "Not recorded" : `${latest!.inputs.foodWasteHouseholdG.toLocaleString("en-IN")} g for the household of ${latest!.inputs.householdSize ?? 1}`}</p>
                  <div className="mt-3 flex justify-center">
                    <FoodContainer grams={latest!.inputs.foodWasteHouseholdG} />
                  </div>
                </Card>
                <Card className="p-5">
                  <p className="text-sm font-semibold text-[#0F5A8E]">Single-use plastic</p>
                  <p className="mt-1 font-display text-4xl font-semibold tabular">
                    {pt.total ?? "–"}
                    <span className="ml-1 font-sans text-base font-medium text-ink-mute">items / week</span>
                  </p>
                  <p className="text-sm text-ink-soft">{pt.unknown ? `${pt.unknown} item type(s) not known` : pt.total != null ? `≈ ${(pt.total * 52).toLocaleString("en-IN")} a year at this rate` : "Not recorded"}</p>
                  <div className="mt-3">
                    <PlasticCollection counts={latest!.inputs.plastic} />
                  </div>
                </Card>
                <Card className="p-5">
                  <p className="text-sm font-semibold text-[#7E4482]">New garments</p>
                  <p className="mt-1 font-display text-4xl font-semibold tabular">
                    {latest!.inputs.clothesNew90 == null ? "–" : Math.round(latest!.inputs.clothesNew90)}
                    <span className="ml-1 font-sans text-base font-medium text-ink-mute">in 90 days</span>
                  </p>
                  <p className="text-sm text-ink-soft">
                    Rolling 90-day total{latest!.inputs.clothesSecondhand90 ? `, plus ${Math.round(latest!.inputs.clothesSecondhand90)} second-hand` : ""}
                  </p>
                  <div className="mt-3">
                    <WardrobeRail count={Math.round(latest!.inputs.clothesNew90 ?? 0)} secondhand={Math.round(latest!.inputs.clothesSecondhand90 ?? 0)} />
                  </div>
                </Card>
              </div>
            </section>

            {/* D: plan */}
            <section aria-labelledby="plan-h" className="mt-10">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <h2 id="plan-h" className="font-display text-2xl font-semibold">
                  My improvement plan
                </h2>
                <Link href="/actions" className="text-sm font-semibold text-forest hover:underline">
                  All suggestions →
                </Link>
              </div>
              {top.length ? (
                <div className="grid gap-5 md:grid-cols-3">
                  {top.map((rec) => (
                    <RecommendationCard key={rec.id} rec={rec} compact />
                  ))}
                </div>
              ) : (
                <Card className="p-6 text-ink-soft">Your reported habits are already strong across the board. Keep checking in to hold onto them.</Card>
              )}
            </section>

            {/* E: progress */}
            <section aria-labelledby="progress-h" className="mt-10">
              <h2 id="progress-h" className="sr-only">
                My progress
              </h2>
              <ChartFrame
                title="My progress"
                actions={
                  <Segmented
                    size="sm"
                    label="Show"
                    value={filter}
                    onChange={setFilter}
                    options={[
                      { value: "overall", label: "Overall" },
                      { value: "all", label: "All" },
                      { value: "food", label: "Food" },
                      { value: "plastic", label: "Plastic" },
                      { value: "clothing", label: "Clothing" },
                    ]}
                  />
                }
                table={{ columns: ["Week", ...shown.map((s) => s.label)], rows: chartData.map((d) => [d.label, ...shown.map((s) => d[s.key as keyof typeof d] as number | null)]) }}
                caption={
                  series.length < 2
                    ? "One point so far. Your line starts with your next weekly check-in."
                    : `ECHO Score per week, ${weekLabel(series[0].week, { short: true })} to ${weekLabel(series[series.length - 1].week, { short: true })}. One point per week; gaps are weeks without a check-in.`
                }
              >
                <TrendChart data={chartData} series={shown} reference={{ y: INITIAL_MILESTONE, label: `Milestone ${INITIAL_MILESTONE}` }} />
              </ChartFrame>
            </section>

            {/* F + G */}
            <section className="mt-10 grid gap-5 md:grid-cols-2" aria-label="Perspective and community">
              <Card className="bg-sand/60 p-6">
                <Eyebrow>A bigger perspective</Eyebrow>
                <p className="mt-3 font-display text-2xl font-semibold leading-snug">{fact.title}</p>
                <p className="mt-2 text-ink-soft">{fact.body}</p>
                {fact.url && (
                  <a href={fact.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-forest underline underline-offset-2">
                    Source: {fact.source}
                  </a>
                )}
              </Card>
              <Card className="p-6">
                <Eyebrow>Community context</Eyebrow>
                <div className="mt-3 flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand">
                    {state.consent.community ? <Sparkles className="h-5 w-5 text-forest" /> : <Lock className="h-5 w-5 text-forest" />}
                  </span>
                  <div>
                    <p className="font-semibold">{state.consent.community ? "Not enough people nearby yet" : "Comparisons are off"}</p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {state.consent.community
                        ? `ECHO only shows local comparisons once at least 30 consenting, active people in ${state.profile?.city || "your area"} take part. Until then, we won't show made-up averages.`
                        : "You haven't opted in to anonymous comparisons. Your score is about your own progress either way."}
                    </p>
                    <Link href="/community" className="mt-2 inline-block text-sm font-semibold text-forest underline underline-offset-2">
                      {state.consent.community ? "About community comparisons" : "Learn more or opt in"}
                    </Link>
                  </div>
                </div>
              </Card>
            </section>
          </div>
        );
      }}
    </RequireScore>
  );
}

function factOfTheWeek(week: string) {
  const facts = [
    ...NATIONAL_STATS.map((s) => ({ title: `${s.display} ${s.unit.split(",")[0]}`, body: `${s.analogy} ${s.year}.`, url: s.source.url, source: s.source.publisher })),
    ...LEARN_CARDS.filter((l) => l.source?.url).map((l) => ({ title: l.title, body: l.body, url: l.source!.url!, source: l.source!.label })),
  ];
  const n = Number(week.slice(-2)) || 0;
  return facts[n % facts.length];
}

