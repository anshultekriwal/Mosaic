"use client";

import Link from "next/link";
import { ArrowRight, Award, BarChart3, BellRing, CalendarCheck, Flame, Leaf, Lock, PenLine, Sparkles, Target } from "lucide-react";
import { RequireScore, CategoryCard, IncompleteNote } from "@/components/echo";
import { Card, Delta, Eyebrow, LinkButton, PageHeader, ProgressBar, ScoreRing } from "@/components/ui";
import { CATEGORIES } from "@/lib/categories";
import { INITIAL_MILESTONE, milestoneFor, nextMilestone, perPersonFoodWaste, plasticTotal, STRETCH_MILESTONE } from "@/lib/scoring/engine";
import { weekLabel } from "@/lib/periods";
import { eventTotals } from "@/lib/history";
import { METRIC_META } from "@/lib/goals";
import { NATIONAL_STATS } from "@/lib/content/india";
import { glance } from "@/lib/summary";
import { cn } from "@/lib/cn";

export default function ImpactPage() {
  return (
    <RequireScore>
      {({ latest, previous, baseline, series, top, goals, streak, state, checkedInThisWeek, points, badges, week }) => {
        const r = latest!.result;
        const score = r.overall;
        const delta = score != null && previous?.result.overall != null ? score - previous.result.overall : null;
        const ms = score != null ? milestoneFor(score) : null;
        const next = score != null ? nextMilestone(score) : null;
        const lastCheckin = [...series].reverse().find((x) => x.source === "checkin");
        const active = goals.filter((g) => g.status === "active");
        const t = eventTotals(state.events, week);
        const g = glance(series);
        const start = baseline ?? series[0];

        const numbers = [
          {
            label: "Food thrown away",
            unit: "g per person per week",
            now: perPersonFoodWaste(latest!.inputs),
            then: perPersonFoodWaste(start.inputs),
          },
          {
            label: "Single-use plastic",
            unit: "items per week",
            now: plasticTotal(latest!.inputs.plastic).total,
            then: plasticTotal(start.inputs.plastic).total,
          },
          {
            label: "New garments",
            unit: "in the last 90 days",
            now: latest!.inputs.clothesNew90,
            then: start.inputs.clothesNew90,
          },
        ];

        return (
          <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
            <PageHeader
              eyebrow="My ECHO Score · Overview"
              title={<>{state.profile?.nickname ? `Hello, ${state.profile.nickname}` : "Your ECHO"}</>}
              actions={
                <>
                  <LinkButton href="/log?tab=checkin">
                    <CalendarCheck className="h-4 w-4" /> {checkedInThisWeek ? "Edit this week" : "Weekly check-in"}
                  </LinkButton>
                  <LinkButton href="/log" variant="secondary">
                    <PenLine className="h-4 w-4" /> Daily log
                  </LinkButton>
                </>
              }
            >
              A glimpse of everything in one place: your score, your numbers, your goals and what to do next.
            </PageHeader>

            {state.profile?.weeklyReminder && !checkedInThisWeek && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sage-soft px-5 py-4 ring-1 ring-sage" role="status">
                <p className="flex items-center gap-2 font-medium">
                  <BellRing className="h-5 w-5 text-forest" aria-hidden /> This week&apos;s check-in is waiting. It takes about 90 seconds.
                </p>
                <LinkButton href="/log?tab=checkin" size="sm">
                  Check In Now
                </LinkButton>
              </div>
            )}

            {/* Score + this week */}
            <section aria-label="Score and this week" className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
              <div className="relative overflow-hidden rounded-2xl bg-moss p-6 text-ivory md:p-8">
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <ScoreRing score={score} size={176} stroke={13} color="#B9D9AF" dark label="Overall ECHO Score" sublabel="ECHO Score" />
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
                        <dd className="font-semibold">{points}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
                <p className="mt-5 text-[0.7rem] text-ivory/55">Milestones ({INITIAL_MILESTONE} and {STRETCH_MILESTONE}) are ECHO&apos;s motivational bands, not scientific sustainability thresholds.</p>
              </div>

              <Card className="flex flex-col p-6">
                <Eyebrow>This week · {weekLabel(week)}</Eyebrow>
                <ul className="mt-4 space-y-3 text-sm">
                  <li className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <CalendarCheck className="h-4 w-4 text-forest" aria-hidden /> Weekly check-in
                    </span>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", checkedInThisWeek ? "bg-sage-soft text-moss" : "bg-sand text-ink-soft")}>{checkedInThisWeek ? "Done" : "Due"}</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <PenLine className="h-4 w-4 text-forest" aria-hidden /> Daily log entries
                    </span>
                    <span className="font-semibold tabular">{t.count}</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span>Food thrown away (logged)</span>
                    <span className="font-semibold tabular">{t.foodBinnedG} g</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span>Single-use items (logged)</span>
                    <span className="font-semibold tabular">{Object.values(t.plastic).reduce((a, b) => a + b, 0)}</span>
                  </li>
                  <li className="flex items-center justify-between gap-3">
                    <span>Disposables avoided</span>
                    <span className="font-semibold tabular">{t.plasticAvoided}</span>
                  </li>
                </ul>
                <LinkButton href="/log" variant="secondary" size="sm" className="mt-auto self-start">
                  Open the log <ArrowRight className="h-4 w-4" />
                </LinkButton>
              </Card>
            </section>

            <div className="mt-4">
              <IncompleteNote result={r} />
            </div>

            {/* Categories */}
            <section aria-labelledby="cats-h" className="mt-10">
              <h2 id="cats-h" className="mb-4 font-display text-2xl font-semibold">
                Your score by category
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {CATEGORIES.map((c) => {
                  const a = r.categories[c].score;
                  const b = previous?.result.categories[c].score;
                  return <CategoryCard key={c} cat={c} result={r} trend={a != null && b != null ? a - b : null} detailed={false} />;
                })}
              </div>
            </section>

            {/* Numbers */}
            <section aria-labelledby="qty-h" className="mt-10">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <h2 id="qty-h" className="font-display text-2xl font-semibold">
                  My consumption and waste
                </h2>
                <p className="text-sm text-ink-mute">
                  {latest!.source === "baseline" ? "From your assessment: a typical week" : `Latest: week of ${weekLabel(latest!.week)}`} · compared with your starting point
                </p>
              </div>
              <Card className="divide-y divide-line">
                {numbers.map((n) => {
                  const now = n.now == null ? null : Math.round(n.now);
                  const then = n.then == null ? null : Math.round(n.then);
                  const change = now != null && then != null && then > 0 ? Math.round(((now - then) / then) * 100) : null;
                  return (
                    <div key={n.label} className="grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
                      <div>
                        <p className="font-semibold">{n.label}</p>
                        <p className="text-xs text-ink-mute">{n.unit}</p>
                      </div>
                      <p className="hidden text-sm text-ink-soft sm:block">
                        Start: <span className="tabular">{then ?? "–"}</span>
                      </p>
                      <p className="font-display text-3xl font-semibold tabular">{now ?? "–"}</p>
                      <div className="col-span-2 sm:col-span-1 sm:justify-self-end">{change != null && then !== now ? <Delta value={change} suffix="%" invert /> : <span className="text-xs text-ink-mute">{latest === start ? "Starting point" : "No change"}</span>}</div>
                    </div>
                  );
                })}
              </Card>
            </section>

            {/* Glimpses */}
            <section aria-labelledby="glimpse-h" className="mt-10">
              <h2 id="glimpse-h" className="mb-4 font-display text-2xl font-semibold">
                Across your ECHO
              </h2>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                <Glimpse icon={BarChart3} title="Insights" href="/insights" cta="See insights">
                  {g.slice(0, 2).map((x) => (
                    <p key={x.key} className="text-sm">
                      <strong className="font-display text-xl text-forest">{x.value}</strong> <span className="text-ink-soft">{x.label}</span>
                    </p>
                  ))}
                </Glimpse>
                <Glimpse icon={Leaf} title="Take Action" href="/actions" cta="All suggestions">
                  {top[0] ? (
                    <>
                      <p className="font-semibold">{top[0].title}</p>
                      <p className="mt-1 text-sm text-ink-soft">
                        {top[0].effort} effort · {top[0].cost}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-ink-soft">Your habits are strong across the board.</p>
                  )}
                </Glimpse>
                <Glimpse icon={Target} title="My Goals" href="/goals" cta="All goals">
                  {active[0] ? (
                    <>
                      <p className="font-semibold">{active[0].goal.title}</p>
                      <p className="mt-1 text-xs text-ink-mute">
                        {METRIC_META[active[0].goal.metric].label}: {active[0].currentRun} of {active[0].goal.weeks} weeks
                      </p>
                      <ProgressBar className="mt-2" value={active[0].currentRun} max={active[0].goal.weeks} label="Goal progress" color="bg-[#5E8D52]" />
                      {active.length > 1 && <p className="mt-2 text-xs text-ink-mute">+{active.length - 1} more active</p>}
                    </>
                  ) : (
                    <p className="text-sm text-ink-soft">No active goals. Pick one small change.</p>
                  )}
                </Glimpse>
                <Glimpse icon={Award} title="Rewards" href="/rewards" cta="See rewards">
                  <p>
                    <strong className="font-display text-2xl text-forest">{points}</strong> <span className="text-sm text-ink-soft">Ripple Points</span>
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {badges.filter((b) => b.earned).length} of {badges.length} badges earned
                  </p>
                </Glimpse>
              </div>
            </section>

            {/* Perspective + community */}
            <section aria-labelledby="persp-h" className="mt-10">
              <h2 id="persp-h" className="mb-4 font-display text-2xl font-semibold">
                A bigger perspective
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {NATIONAL_STATS.map((s) => (
                  <Card key={s.id} className="p-5">
                    <Eyebrow>{s.category}</Eyebrow>
                    <p className="mt-2 font-display text-2xl font-semibold">{s.amount}</p>
                    <p className="text-sm text-ink-soft">{s.cardLabel.charAt(0).toLowerCase() + s.cardLabel.slice(1)}</p>
                    <p className="mt-3 text-sm">{s.takeaway}</p>
                    <a href={s.source.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-semibold text-forest underline underline-offset-2">
                      Source: {s.source.publisher}
                    </a>
                  </Card>
                ))}
              </div>
              <Card className="mt-5 flex items-start gap-3 p-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand">
                  {state.consent.community ? <Sparkles className="h-5 w-5 text-forest" /> : <Lock className="h-5 w-5 text-forest" />}
                </span>
                <div>
                  <p className="font-semibold">Community comparisons: {state.consent.community ? "on" : "off"}</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {state.consent.community
                      ? `You've opted in. ECHO shows local comparisons only once at least 30 consenting, active people in ${state.profile?.city || "your area"} take part.`
                      : "You haven't opted in to anonymous comparisons currently, so your score reflects your own progress only."}
                  </p>
                  <Link href="/community" className="mt-2 inline-block text-sm font-semibold text-forest underline underline-offset-2">
                    {state.consent.community ? "About community comparisons" : "Learn more or opt in"}
                  </Link>
                </div>
              </Card>
            </section>
          </div>
        );
      }}
    </RequireScore>
  );
}

function Glimpse({ icon: Icon, title, href, cta, children }: { icon: typeof Leaf; title: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <Card className="flex flex-col p-5">
      <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-mute">
        <Icon className="h-4 w-4 text-forest" aria-hidden /> {title}
      </p>
      <div className="flex-1">{children}</div>
      <Link href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
        {cta} <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </Card>
  );
}
