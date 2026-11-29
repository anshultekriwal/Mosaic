"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight, BadgeCheck, Check, CircleAlert, Clock, IndianRupee, Plus, Ruler, Sparkles, TrendingUp } from "lucide-react";
import { Card, EmptyState, LinkButton, LoadingPage, Pill, ScoreRing, Button } from "@/components/ui";
import { CATEGORY_META } from "@/lib/categories";
import { cn } from "@/lib/cn";
import { useEchoData } from "@/lib/useEchoData";
import { actions } from "@/lib/state/store";
import { biggestOpportunity, strongestHabit, type Recommendation } from "@/lib/recommendations";
import { LEARN_CARDS } from "@/lib/content/learn";
import { milestoneFor } from "@/lib/scoring/engine";
import type { CategoryId, ScoreResult } from "@/lib/scoring/types";

/** Renders children only when there is at least one score; otherwise a helpful empty state. */
export function RequireScore({ children }: { children: (data: NonNullable<ReturnType<typeof useEchoData>["d"]> & { state: NonNullable<ReturnType<typeof useEchoData>["state"]> }) => ReactNode }) {
  const { ready, state, d } = useEchoData();
  if (!ready) return <LoadingPage />;
  if (!state || !d || !d.latest) {
    const inProgress = state?.assessment && !state.assessment.completedAt;
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState
          icon={<Sparkles className="h-5 w-5" />}
          title={inProgress ? "Your assessment is waiting" : "Your ECHO starts with five minutes"}
          action={
            <>
              <LinkButton href={inProgress ? "/assess" : "/start"}>{inProgress ? "Continue assessment" : "Discover my ECHO Score"}</LinkButton>
              {!inProgress && (
                <LinkButton href="/start?demo=1" variant="secondary">
                  Explore the demo
                </LinkButton>
              )}
            </>
          }
        >
          {inProgress
            ? "Pick up where you left off. Your answers have been saved."
            : "Answer a few questions about food, plastic and clothing to see your score, what shaped it, and what you could change."}
        </EmptyState>
      </div>
    );
  }
  return <>{children({ ...d, state })}</>;
}

export function IncompleteNote({ result }: { result: ScoreResult }) {
  if (result.complete) return null;
  const missing = result.missingCategories.map((c) => CATEGORY_META[c].label);
  return (
    <p className="flex items-start gap-2 rounded-xl bg-[#FFF4DB] px-3 py-2 text-sm text-[#6B4A00]" role="note">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>
        <strong>Incomplete assessment.</strong>{" "}
        {missing.length
          ? `${missing.join(" and ")} couldn't be scored, so the overall score uses the other ${missing.length === 2 ? "category" : "categories"} only.`
          : "Some answers were skipped; they're left out rather than counted as zero."}{" "}
        <Link href="/assess" className="font-semibold underline">
          Complete it
        </Link>
      </span>
    </p>
  );
}

export function CategoryCard({ cat, result, trend, detailed = true }: { cat: CategoryId; result: ScoreResult; trend?: number | null; detailed?: boolean }) {
  const m = CATEGORY_META[cat];
  const c = result.categories[cat];
  const strong = strongestHabit(result, cat);
  const opp = biggestOpportunity(result, cat);
  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex items-center gap-4 border-b border-line p-5">
        <ScoreRing score={c.score} size={84} stroke={8} color="#4E8A5E" label={`${m.label} score`} />
        <div>
          <div className="flex items-center gap-2">
            <m.icon className="h-4 w-4 text-ink-mute" aria-hidden />
            <h3 className="font-display text-xl font-semibold">{m.impactLabel}</h3>
          </div>
          <p className="text-sm text-ink-soft">{c.score == null ? "Not enough answers to score" : `${c.score} / 100 · ${milestoneFor(c.score).label}`}</p>
          {trend != null && (
            <p className={cn("mt-1 inline-flex items-center gap-1 text-xs font-semibold", trend > 0 ? "text-[#2B5A3C]" : trend < 0 ? "text-[#8A3F20]" : "text-ink-mute")}>
              <TrendingUp className={cn("h-3.5 w-3.5", trend < 0 && "rotate-180")} aria-hidden />
              {trend === 0 ? "No change" : `${trend > 0 ? "+" : ""}${trend} since last check-in`}
            </p>
          )}
        </div>
      </div>
      {detailed && (
        <div className="flex flex-1 flex-col gap-3 p-5 text-sm">
          <p className="text-ink-soft">{m.blurb}</p>
          {strong && (
            <p className="flex gap-2">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2B5A3C]" aria-hidden />
              <span>
                <span className="font-semibold">Strongest habit:</span> {strong.label.toLowerCase()} ({strong.value.toLowerCase()})
              </span>
            </p>
          )}
          {opp && (
            <p className="flex gap-2">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#9A4A28]" aria-hidden />
              <span>
                <span className="font-semibold">Biggest opportunity:</span> {opp.label.toLowerCase()} ({opp.value.toLowerCase()})
              </span>
            </p>
          )}
          <Link href={`/insights#breakdown-${cat}`} className="mt-auto inline-flex items-center gap-1 pt-2 font-semibold text-forest hover:underline">
            Detailed breakdown <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      )}
    </Card>
  );
}

const COST_STYLE = { Free: "bg-sage-soft text-[#2B5A3C]", "Low-cost": "bg-[#FFF4DB] text-[#6B4A00]", "May cost more": "bg-terracotta-soft text-[#8A3F20]" };

export function RecommendationCard({ rec, compact = false, featured = false }: { rec: Recommendation; compact?: boolean; featured?: boolean }) {
  const m = CATEGORY_META[rec.category];
  const [added, setAdded] = useState(false);
  const learn = rec.learnId ? LEARN_CARDS.find((l) => l.id === rec.learnId) : null;
  return (
    <Card className={cn("flex flex-col p-5", featured && "ring-2 ring-forest/30")}>
      <div className="flex flex-wrap items-center gap-2">
        <Pill className={cn(m.soft, m.text)}>
          <m.icon className="h-3.5 w-3.5" aria-hidden /> {m.label}
        </Pill>
        <Pill className={COST_STYLE[rec.cost]}>
          <IndianRupee className="h-3 w-3" aria-hidden /> {rec.cost}
        </Pill>
        <Pill>
          <Clock className="h-3 w-3" aria-hidden /> {rec.effort} effort
        </Pill>
      </div>
      <h3 className={cn("mt-3 font-display font-semibold", featured ? "text-2xl" : "text-xl")}>{rec.title}</h3>
      <p className="mt-1 text-sm text-ink-soft">{rec.observation}</p>
      {!compact && (
        <>
          <p className="mt-3 text-sm">
            <span className="font-semibold">Why it matters: </span>
            {rec.why}
          </p>
          <ol className="mt-3 space-y-1.5 text-sm">
            {rec.how.map((h, i) => (
              <li key={h} className="flex gap-2">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sand text-xs font-bold">{i + 1}</span>
                {h}
              </li>
            ))}
          </ol>
          <p className="mt-3 flex gap-2 text-sm text-ink-soft">
            <Ruler className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {rec.measure}
          </p>
          {rec.context && <p className="mt-3 rounded-xl bg-sky-soft p-3 text-sm">{rec.context}</p>}
          {learn && (
            <Link href={`/actions#learn-${learn.id}`} className="mt-3 text-sm font-semibold text-forest underline underline-offset-2">
              Read: {learn.title}
            </Link>
          )}
        </>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        {rec.scoreGain > 0 ? (
          <span className="text-xs text-ink-mute">
            Simulated: up to <strong className="text-ink">+{rec.categoryGain}</strong> {m.label} · +{rec.scoreGain} overall
          </span>
        ) : (
          <span className="text-xs text-ink-mute">Helps you measure first</span>
        )}
        {rec.goal &&
          (added ? (
            <Link href="/goals" className="inline-flex items-center gap-1 text-sm font-semibold text-[#2B5A3C]">
              <Check className="h-4 w-4" /> Goal set · view
            </Link>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                actions.addGoal(rec.goal!, "recommendation");
                setAdded(true);
              }}
            >
              <Plus className="h-4 w-4" /> Make it a goal
            </Button>
          ))}
      </div>
    </Card>
  );
}
