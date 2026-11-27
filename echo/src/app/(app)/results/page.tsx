"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, ChartNoAxesColumn, Target } from "lucide-react";
import { RequireScore, CategoryCard, IncompleteNote, RecommendationCard } from "@/components/echo";
import { Button, Eyebrow, LinkButton, ScoreRing } from "@/components/ui";
import { CATEGORIES } from "@/lib/categories";
import { actions } from "@/lib/state/store";
import { INITIAL_MILESTONE, milestoneFor, nextMilestone, STRETCH_MILESTONE } from "@/lib/scoring/engine";

export default function ResultsPage() {
  const router = useRouter();
  return (
    <RequireScore>
      {({ latest, series, top, state }) => {
        const r = latest!.result;
        const first = series.length === 1;
        const score = r.overall;
        const ms = score != null ? milestoneFor(score) : null;
        const next = score != null ? nextMilestone(score) : null;
        const lead = top[0];
        return (
          <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
            <section className="relative overflow-hidden rounded-3xl bg-moss px-6 py-12 text-center text-ivory md:py-16" aria-labelledby="score-h">
              <svg aria-hidden className="absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 opacity-20" viewBox="0 0 100 100">
                {[14, 22, 30, 38, 46].map((rr, i) => (
                  <circle key={rr} cx="50" cy="50" r={rr} fill="none" stroke="#B9D9AF" strokeWidth="0.25" className="motion-safe:animate-ripple" style={{ transformOrigin: "50px 50px", animationDelay: `${i * 0.5}s` }} />
                ))}
              </svg>
              <div className="relative animate-rise">
                <Eyebrow className="text-sage">{state.profile?.nickname ? `${state.profile.nickname}, this is` : "This is"} {first ? "your starting point" : "your latest score"}</Eyebrow>
                <h1 id="score-h" className="mt-2 font-display text-3xl font-semibold md:text-4xl">
                  Your ECHO Score
                </h1>
                <div className="mt-8 flex justify-center">
                  <ScoreRing score={score} size={240} stroke={16} color="#B9D9AF" dark label="Overall ECHO Score" sublabel="out of 100" />
                </div>
                {ms && (
                  <p className="mt-6 text-xl">
                    <span className="font-display font-semibold text-sage">{ms.label}</span>
                  </p>
                )}
                <p className="mx-auto mt-3 max-w-xl text-ivory/80">
                  {first
                    ? "This is where you're starting from, not a verdict. Every check-in from here shows how your choices change."
                    : "Compared with your earlier check-ins, here's where things stand."}{" "}
                  {next && score != null && score < INITIAL_MILESTONE && <>Your first milestone is {INITIAL_MILESTONE}.</>}
                  {score != null && score >= INITIAL_MILESTONE && score < STRETCH_MILESTONE && <>Your stretch milestone is {STRETCH_MILESTONE}.</>}
                </p>
                <p className="mx-auto mt-4 max-w-lg text-xs text-ivory/55">
                  ECHO milestones are experimental, motivational bands, not official sustainability thresholds. Overall = 35% Food + 35% Plastic + 30% Clothing.
                </p>
              </div>
            </section>

            <div className="mt-6">
              <IncompleteNote result={r} />
            </div>

            <section className="mt-10" aria-labelledby="cats-h">
              <h2 id="cats-h" className="sr-only">
                Category scores
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {CATEGORIES.map((c) => (
                  <CategoryCard key={c} cat={c} result={r} />
                ))}
              </div>
            </section>

            {lead && (
              <section className="mt-12" aria-labelledby="opp-h">
                <Eyebrow>Your biggest opportunity this week</Eyebrow>
                <h2 id="opp-h" className="mb-4 mt-1 font-display text-3xl font-semibold">
                  One achievable change to start with
                </h2>
                <RecommendationCard rec={lead} featured />
              </section>
            )}

            <div className="mt-10 flex flex-wrap gap-3">
              <LinkButton href="/insights#breakdown" size="lg">
                <ChartNoAxesColumn className="h-4 w-4" /> See My Full Breakdown
              </LinkButton>
              {lead?.goal ? (
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => {
                    actions.addGoal(lead.goal!, "recommendation");
                    router.push("/goals");
                  }}
                >
                  <Target className="h-4 w-4" /> Set My First Goal
                </Button>
              ) : (
                <LinkButton href="/actions" size="lg" variant="secondary">
                  <Target className="h-4 w-4" /> Set My First Goal
                </LinkButton>
              )}
              <LinkButton href="/methodology#scoring" size="lg" variant="ghost">
                <BookOpen className="h-4 w-4" /> Understand My Score
              </LinkButton>
            </div>
            <p className="mt-8 text-sm text-ink-mute">
              Next: <Link href="/impact" className="font-semibold text-forest underline">go to your dashboard <ArrowRight className="inline h-3.5 w-3.5" /></Link>
            </p>
          </div>
        );
      }}
    </RequireScore>
  );
}
