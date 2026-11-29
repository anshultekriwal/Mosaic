"use client";

import { useMemo, useState } from "react";
import { FlaskConical, ShieldCheck, Users } from "lucide-react";
import { Card, Eyebrow, LoadingPage, PageHeader, Toggle } from "@/components/ui";
import { actions } from "@/lib/state/store";
import { useEchoData } from "@/lib/useEchoData";
import { SURVEY } from "@/lib/content/survey";
import { isSupabaseConfigured } from "@/lib/supabase";

/** Minimum distinct, consenting, active people before any comparison is shown. */
const MIN_COHORT = 30;

export default function CommunityPage() {
  const { ready, state, d } = useEchoData();
  const [demo, setDemo] = useState(false);
  const fictional = useMemo(() => fictionalDistribution(), []);
  if (!ready) return <LoadingPage />;
  const consent = state?.consent.community ?? false;
  const myScore = d?.latest?.result.overall ?? null;
  const isDemoMode = state?.mode === "demo";

  return (
    <div className="justify-paras mx-auto max-w-5xl px-4 py-8 md:py-12">
      <PageHeader eyebrow="Community" title={<span className="md:whitespace-nowrap">See how your community is making an impact</span>}>
        <p>
          Explore how your ECHO Score compares with others in your community. Discover shared habits, celebrate collective progress and see how individual choices come together to create a bigger impact. Remember, it&apos;s not about being ahead of others, but about taking steps towards more conscious living together.
        </p>
        <p className="mt-3 text-sm text-ink-mute">ECHO only shows comparisons built from real, consenting people: never invented averages, and never anyone&apos;s individual answers.</p>
      </PageHeader>

      <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sand">
              <Users className="h-5 w-5 text-forest" aria-hidden />
            </span>
            <div>
              <h2 className="font-display font-semibold t-sub">{state?.profile?.city ? `${state.profile.city}` : "Your area"}: not enough participants yet</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Comparisons unlock when at least {MIN_COHORT} distinct people who have opted in and checked in recently share a city or region. Smaller groups stay hidden so no one can be identified.
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl bg-sand/60 p-3">
                  <dt className="text-xs text-ink-mute">Participants</dt>
                  <dd className="font-display text-2xl font-semibold">{isSupabaseConfigured() ? "–" : "0"}</dd>
                </div>
                <div className="rounded-xl bg-sand/60 p-3">
                  <dt className="text-xs text-ink-mute">Needed</dt>
                  <dd className="font-display text-2xl font-semibold">{MIN_COHORT}</dd>
                </div>
                <div className="rounded-xl bg-sand/60 p-3">
                  <dt className="text-xs text-ink-mute">Period</dt>
                  <dd className="font-semibold">Last 4 weeks</dd>
                </div>
              </dl>
              {!isSupabaseConfigured() && <p className="mt-3 text-xs text-ink-mute">This version stores data only in your browser, so there is no shared pool yet. Comparisons need the optional account service.</p>}
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <Toggle
            checked={consent}
            onChange={(v) => actions.setConsent(v)}
            label="Include me in anonymous comparisons"
            description="Off by default. When on, only aggregated statistics (like a city median) would ever leave your device. You can switch it off any time."
          />
          <p className="mt-4 flex items-start gap-2 text-xs text-ink-mute">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden /> No names, no exact locations and no individual answers are ever shown to others.
          </p>
          {isDemoMode && <p className="mt-3 text-xs text-ink-mute">In demo mode this setting only affects the fictional profile.</p>}
        </Card>
      </div>

      <section className="mt-10" aria-labelledby="example-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="example-h" className="font-display font-semibold t-sub">
            What a comparison will look like
          </h2>
          <button type="button" aria-pressed={demo} onClick={() => setDemo((x) => !x)} className="rounded-full bg-[#FFF4DB] px-4 py-2 text-sm font-semibold text-[#6B4A00] ring-1 ring-[#E9D49A]">
            <FlaskConical className="mr-1 inline h-4 w-4" aria-hidden /> {demo ? "Hide" : "Show"} fictional example
          </button>
        </div>
        {demo && (
          <Card className="mt-4 border-2 border-dashed border-[#E9D49A] p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#6B4A00]">Fictional example · not real people · not your city</p>
            <p className="mt-1 text-sm text-ink-soft">
              {fictional.n} made-up scores, to show the layout. Median {fictional.median}.{myScore != null && ` Your real score (${myScore}) is marked.`}
            </p>
            <div className="mt-5 flex h-40 items-end gap-1.5" role="img" aria-label={`Fictional distribution of ${fictional.n} scores in bands of 10, median ${fictional.median}`}>
              {fictional.bins.map((b, i) => {
                const mine = myScore != null && myScore >= i * 10 && myScore < (i + 1) * 10 + (i === 9 ? 1 : 0);
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[0.65rem] tabular text-ink-mute">{b}</span>
                    <div className="w-full rounded-t" style={{ height: `${(b / fictional.max) * 110}px`, background: mine ? "#B85A33" : "#C9C2AF" }} />
                    <span className="text-[0.65rem] tabular text-ink-mute">{i * 10}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </section>

      <section className="mt-12" aria-labelledby="survey-h">
        <Eyebrow>Research context</Eyebrow>
        <h2 id="survey-h" className="mt-1 font-display font-semibold t-sub">
          From the ECHO survey ({SURVEY.responses} responses)
        </h2>
        <p className="mt-1 text-sm text-ink-soft">{SURVEY.caveat} Shown as context for the project, not as a benchmark for you.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {SURVEY.habits.map((h) => (
            <li key={h.label} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
              <p className="font-display text-3xl font-semibold tabular">
                {h.n}
                <span className="text-base font-normal text-ink-mute"> of {h.of}</span>
              </p>
              <p className="text-sm text-ink-soft">{h.label}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Deterministic, obviously fictional numbers for the layout preview. */
function fictionalDistribution() {
  const bins = [0, 1, 3, 6, 9, 11, 8, 5, 2, 1];
  const n = bins.reduce((a, b) => a + b, 0);
  let acc = 0;
  let median = 0;
  for (let i = 0; i < bins.length; i++) {
    acc += bins[i];
    if (acc >= n / 2) {
      median = i * 10 + 5;
      break;
    }
  }
  return { bins, n, median, max: Math.max(...bins) };
}
