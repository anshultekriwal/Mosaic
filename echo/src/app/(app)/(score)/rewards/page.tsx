"use client";

import { Lock } from "lucide-react";
import { RequireScore } from "@/components/echo";
import { Card, Eyebrow, PageHeader, ProgressBar } from "@/components/ui";
import { Badge } from "@/components/Badge";
import { POINT_RULES } from "@/lib/rewards";
import { cn } from "@/lib/cn";

export default function RewardsPage() {
  return (
    <RequireScore>
      {({ points, ledger, badges, streak }) => {
        const earned = badges.filter((b) => b.earned);
        const next = badges.filter((b) => !b.earned).sort((a, b) => b.current / b.target - a.current / a.target)[0];
        const recent = [...ledger].filter((e) => e.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
        return (
          <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
            <PageHeader eyebrow="My ECHO Score · Rewards" title="Ripple Points and Badges">
              Every small step deserves recognition. Earn Ripple Points by checking in, setting and completing goals, and exploring new ways to live more consciously. Your Ripple Points celebrate your participation and progress, while your ECHO Score reflects the everyday habits you report.
            </PageHeader>

            <div className="grid gap-5 md:grid-cols-[1fr_1.4fr]">
              <Card className="bg-moss p-7 text-ivory">
                <Eyebrow className="text-sage">Your balance</Eyebrow>
                <p className="mt-2 font-display text-7xl font-semibold tabular">{points}</p>
                <p className="text-ivory/70">Ripple Points · {streak}-week check-in streak</p>
                {next && (
                  <div className="mt-6">
                    <p className="text-sm">
                      Closest badge: <strong>{next.name}</strong>
                    </p>
                    <div className="mt-2 h-2 rounded-full bg-ivory/15">
                      <div className="h-2 rounded-full bg-sage" style={{ width: `${(next.current / next.target) * 100}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-ivory/60">{next.requirement}</p>
                  </div>
                )}
                <p className="mt-6 text-xs text-ivory/55">Ripple Points have no cash value and can&apos;t be redeemed. Real rewards would only come with verified partners.</p>
              </Card>
              <Card className="p-6">
                <h2 className="font-display text-xl font-semibold">How to earn</h2>
                <ul className="mt-3 divide-y divide-line text-sm">
                  {[
                    ["Complete your first assessment", POINT_RULES.baseline, "once"],
                    ["Complete a weekly check-in", POINT_RULES.checkin, "once per week"],
                    ["Set your first goal", POINT_RULES.firstGoal, "once"],
                    ["Complete a measurable goal", POINT_RULES.goalComplete, "once per goal"],
                    ["Read an explainer", POINT_RULES.learn, "once per explainer"],
                    ["Check in 4 weeks in a row", POINT_RULES.streak4, "every 4 weeks of a streak"],
                  ].map(([l, p, f]) => (
                    <li key={String(l)} className="flex items-center justify-between gap-3 py-2.5">
                      <span>
                        {l} <span className="text-ink-mute">· {f}</span>
                      </span>
                      <span className="font-semibold tabular text-forest">+{p}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink-mute">Points are worked out from what you&apos;ve actually done, so repeating a tap, re-submitting a week or reopening an explainer never adds more.</p>
              </Card>
            </div>

            <section className="mt-12" aria-labelledby="badges-h">
              <h2 id="badges-h" className="mb-4 font-display text-2xl font-semibold">
                Badges · {earned.length} of {badges.length}
              </h2>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {badges.map((b) => (
                  <li key={b.id}>
                    <Card className={cn("flex h-full gap-4 p-5", !b.earned && "bg-paper/70")}>
                      <div className="relative">
                        <Badge id={b.id} earned={b.earned} />
                        {!b.earned && <Lock className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-paper p-0.5 text-ink-mute" aria-hidden />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-lg font-semibold">{b.name}</h3>
                        <p className="text-sm text-ink-soft">{b.description}</p>
                        <p className="mt-2 text-xs text-ink-mute">{b.requirement}</p>
                        <div className="mt-2">
                          <ProgressBar value={b.current} max={b.target} label={`${b.name} progress`} color={b.earned ? "bg-[#5E8D52]" : "bg-forest"} />
                          <p className="mt-1 text-xs font-semibold tabular">{b.earned ? "Earned" : `${b.current} / ${b.target}`}</p>
                        </div>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-12" aria-labelledby="hist-h">
              <h2 id="hist-h" className="mb-4 font-display text-2xl font-semibold">
                Recent points
              </h2>
              <Card className="divide-y divide-line">
                {recent.map((e) => (
                  <div key={e.key} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span>
                      {e.label}
                      <span className="block text-xs text-ink-mute">{new Date(e.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                    </span>
                    <span className="font-semibold tabular text-forest">+{e.points}</span>
                  </div>
                ))}
                {ledger
                  .filter((e) => !e.at)
                  .map((e) => (
                    <div key={e.key} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                      <span>{e.label}</span>
                      <span className="font-semibold tabular text-forest">+{e.points}</span>
                    </div>
                  ))}
              </Card>
            </section>
          </div>
        );
      }}
    </RequireScore>
  );
}
