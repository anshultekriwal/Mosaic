import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import {
  ALGORITHM_VERSION,
  CATEGORY_WEIGHTS,
  DISPOSAL_LABEL,
  DISPOSAL_SCORE,
  END_OF_USE_LABEL,
  END_OF_USE_SCORE,
  FREQ_LABEL,
  FREQ_SCORE,
  INDICATOR_WEIGHTS,
  LEFTOVER_LABEL,
  LEFTOVER_SCORE,
  MILESTONES,
  MIN_CATEGORY_COVERAGE,
  SCALES,
} from "@/lib/scoring/engine";
import { WASTE_FREQ_PER_WEEK } from "@/lib/history";
import { NATIONAL_STATS } from "@/lib/content/india";
import { SURVEY } from "@/lib/content/survey";
import { POINT_RULES } from "@/lib/rewards";

export const metadata: Metadata = { title: "Methodology" };

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function MethodologyPage() {
  const W = INDICATOR_WEIGHTS;
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest">Methodology</p>
      <h1 className="mt-3 font-display text-5xl font-semibold leading-tight">How ECHO works, in full.</h1>
      <p className="mt-5 text-lg text-ink-soft">
        Everything that produces your score is listed here. Current algorithm: <code className="rounded bg-sand px-1.5 py-0.5 text-sm">{ALGORITHM_VERSION}</code>.
      </p>
      <p className="mt-4 rounded-2xl bg-[#FFF4DB] p-4 text-sm text-[#6B4A00]">
        <strong>Read this first.</strong> The ECHO Score is a provisional, experimental measure of <em>reported habits</em>. Its weights and scales are prototype assumptions chosen to be understandable and fair, not scientifically validated environmental coefficients. It is not a carbon footprint and doesn&apos;t estimate emissions or kilograms saved.
      </p>

      <H2 id="questionnaire">Questionnaire structure</H2>
      <P>
        The first assessment has about 20 short screens across food, plastic and clothing, plus one on barriers. Some screens are skipped when they don&apos;t apply (for example, the &ldquo;need or want&rdquo; question when no clothes were bought). Answers are saved after every change. Every question that can reasonably be unknown has a &ldquo;Not sure&rdquo; option.
      </P>
      <P>
        Questions are labelled <strong>You</strong> or <strong>Your household</strong>. Household food waste is divided by household size to give a per-person figure. Diet, eating out, delivery and processed food are recorded for insights and suggestions only; they are <strong>not scored</strong>, because we don&apos;t have an evidence-backed method for scoring them fairly from these answers.
      </P>

      <H2 id="scoring">Scoring weights</H2>
      <div className="mt-4 rounded-2xl bg-moss p-5 text-center font-display text-xl text-ivory md:text-2xl">
        ECHO Score = {CATEGORY_WEIGHTS.food} × Food + {CATEGORY_WEIGHTS.plastic} × Plastic + {CATEGORY_WEIGHTS.clothing.toFixed(2)} × Clothing
      </div>
      <P>
        Category scores are rounded to whole numbers first, then combined and rounded to the nearest whole number (halves round up). Example: Food 76, Plastic 62, Clothing 84 gives 26.6 + 21.7 + 25.2 = 73.5, so an ECHO Score of 74.
      </P>

      <Table
        caption="Food (0–100)"
        rows={[
          ["Food thrown away per person per week", pct(W.food.foodWaste), `Linear: 0 g = 100, ${SCALES.foodWasteMaxG.toLocaleString("en-IN")} g or more = 0`],
          ["How often edible food is thrown away", pct(W.food.avoidable), `Linear: 0 times = 100, ${SCALES.avoidableMaxPerWeek} or more a week = 0. Answers map to ${Object.entries(WASTE_FREQ_PER_WEEK).map(([k, v]) => `${k.replace(/_/g, " ")} → ${v}`).join(", ")} times a week.`],
          ["What happens to leftovers", pct(W.food.leftovers), Object.entries(LEFTOVER_SCORE).map(([k, v]) => `${LEFTOVER_LABEL[k as keyof typeof LEFTOVER_LABEL]} ${v}`).join(" · ")],
          ["Meal planning and using food up", pct(W.food.planning), Object.entries(FREQ_SCORE).map(([k, v]) => `${FREQ_LABEL[k as keyof typeof FREQ_LABEL]} ${v}`).join(" · ")],
        ]}
      />
      <Table
        caption="Plastic (0–100)"
        rows={[
          ["Single-use items per week", pct(W.plastic.singleUse), `Linear: 0 items = 100, ${SCALES.plasticMaxItems} or more = 0. Six item types, each counted once. Needs at least 4 of 6 types answered; partly answered totals are flagged.`],
          ["Using reusables when the chance comes up", pct(W.plastic.reusables), "Average over situations that apply to you (Always 100 … Never 0). 'Doesn't apply' situations are excluded."],
          ["Segregation and disposal", pct(W.plastic.disposal), `${Object.entries(DISPOSAL_SCORE).map(([k, v]) => `${DISPOSAL_LABEL[k as keyof typeof DISPOSAL_LABEL]} ${v}`).join(" · ")}. Local collection is recorded but never scored.`],
        ]}
      />
      <Table
        caption="Clothing (0–100)"
        rows={[
          ["New garments in the rolling 90 days", pct(W.clothing.newItems), `Linear: 0 = 100, ${SCALES.clothesMax90} or more = 0`],
          ["Repairing and rewearing", pct(W.clothing.repair), "Always 100 · Often 75 · Sometimes 50 · Rarely 25 · Never 0"],
          ["End of use", pct(W.clothing.endOfUse), `${Object.entries(END_OF_USE_SCORE).map(([k, v]) => `${END_OF_USE_LABEL[k as keyof typeof END_OF_USE_LABEL]} ${v}`).join(" · ")}. 'Haven't let go of any yet' is not applicable.`],
          ["Second-hand share of garments acquired", pct(W.clothing.secondhand), `Share ÷ ${pct(SCALES.secondhandFullShare)}, capped at 100. Not applicable when nothing was acquired, so buying nothing is never penalised.`],
        ]}
      />

      <H2 id="missing">Missing and incomplete answers</H2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
        <li>Skipped and &ldquo;Not sure&rdquo; answers are never treated as zero. Their weight is shared among the answered indicators in that category.</li>
        <li>A category needs at least {pct(MIN_CATEGORY_COVERAGE)} of its weight answered (or not applicable) to be scored.</li>
        <li>If a whole category can&apos;t be scored, the overall score is calculated from the others with their weights rescaled, and is clearly marked incomplete.</li>
      </ul>

      <H2 id="weekly">Weekly check-ins, quick logs and history</H2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
        <li>The reporting period is the ISO week (Monday to Sunday). There is one score per week; re-submitting a week replaces it rather than adding to it.</li>
        <li>Quick logs prefill the check-in. Only the confirmed check-in is scored, so nothing is counted twice.</li>
        <li>Clothing uses a rolling 13-week (91-day) window: check-ins where they exist, the first assessment&apos;s 90-day answer spread evenly over the weeks before it, and quick logs for any other weeks.</li>
        <li>Each saved score keeps the algorithm version used. If the method changes, past scores are kept exactly as they were, and change-over-time comparisons only use scores from the same version.</li>
        <li>Your ECHO Score never rises just because you open the app or press buttons.</li>
      </ul>

      <H2 id="milestones">Milestones</H2>
      <Table caption="ECHO's experimental motivational bands (not official sustainability thresholds)" rows={MILESTONES.map((m) => [m.label, `${m.min}–${m.max}`, ""])} />
      <P>The first milestone is 70; the stretch milestone is 85. These encourage steady improvement and don&apos;t claim that 70 is an environmental optimum.</P>

      <H2 id="points">Ripple Points</H2>
      <P>
        Engagement points, kept separate from the score: first assessment +{POINT_RULES.baseline}, weekly check-in +{POINT_RULES.checkin}, first goal +{POINT_RULES.firstGoal}, completed goal +{POINT_RULES.goalComplete}, explainer read +{POINT_RULES.learn}, every 4 consecutive weekly check-ins +{POINT_RULES.streak4}. Points are recalculated from your data each time, so every eligible event counts exactly once. Goals are verified only from check-ins on or after the week they were set.
      </P>

      <H2 id="suggestions">Suggestions</H2>
      <P>
        Suggestions are triggered by your own answers. Each one shows a simulated score change, calculated by running the same engine on your inputs with that change applied. That is a score simulation, not an estimate of environmental savings. Ranking favours low-effort changes, and free ones if you told us cost is a barrier.
      </P>

      <H2 id="limitations">Limitations</H2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
        <li>All data is self-reported and often estimated. Memory and social desirability can bias it.</li>
        <li>The weights and scales are judgement calls for a prototype. Different reasonable choices would give different scores.</li>
        <li>The score covers three categories only. It says nothing about energy, travel or other parts of a footprint.</li>
        <li>Single-use item counts treat every item equally, whatever its size or material.</li>
      </ul>

      <H2 id="survey">Survey sample</H2>
      <P>
        Answer options and priorities were informed by ECHO&apos;s survey: {SURVEY.responses} responses, {SURVEY.period}. {SURVEY.caveat} The survey shaped what ECHO asks and which features it emphasises. No scoring model was statistically derived from it.
      </P>

      <H2 id="sources">National data sources</H2>
      <ul className="mt-4 space-y-3">
        {NATIONAL_STATS.map((s) => (
          <li key={s.id} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
            <p className="font-semibold">
              {s.category}: {s.display} {s.unit} ({s.year})
            </p>
            <p className="mt-1 text-sm text-ink-soft">{s.scope}</p>
            <a href={s.source.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-forest underline">
              {s.source.publisher}: {s.source.name} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      <P>Per-day and per-person figures shown with these totals are simple arithmetic (÷ 365, or ÷ an assumed 1.43 billion people) and are labelled as such.</P>
    </article>
  );
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mt-14 scroll-mt-24 font-display text-3xl font-semibold">
      {children}
    </h2>
  );
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 leading-relaxed text-ink-soft">{children}</p>;
}
function Table({ caption, rows }: { caption: string; rows: [string, string, string][] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl bg-paper ring-1 ring-line">
      <table className="w-full text-left text-sm">
        <caption className="px-4 pt-4 text-left font-display text-lg font-semibold text-ink">{caption}</caption>
        <thead>
          <tr className="text-ink-mute">
            <th className="px-4 py-2 font-semibold">Indicator</th>
            <th className="px-4 py-2 font-semibold">Weight</th>
            <th className="px-4 py-2 font-semibold">How it&apos;s scored</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-line align-top">
              <td className="px-4 py-3 font-medium">{r[0]}</td>
              <td className="px-4 py-3 tabular">{r[1]}</td>
              <td className="px-4 py-3 text-ink-soft">{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
