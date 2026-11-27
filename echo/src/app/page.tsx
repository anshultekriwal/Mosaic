import Link from "next/link";
import { ArrowRight, ArrowUpRight, ClipboardList, LineChart, Sprout } from "lucide-react";
import { Hero } from "@/components/landing/Hero";
import { Footer, SiteHeader } from "@/components/shell/Nav";
import { LinkButton } from "@/components/ui";
import { DailyUnits, FoodComparison } from "@/components/india/StatViz";
import { RippleIllustration } from "@/components/landing/Ripple";
import { NATIONAL_STATS } from "@/lib/content/india";
import { SURVEY } from "@/lib/content/survey";
import { cn } from "@/lib/cn";

const STAT_STYLE = {
  food: { card: "bg-[#3b2016]", accent: "text-terracotta", chip: "bg-terracotta/20 text-terracotta", color: "#DB8B67" },
  plastic: { card: "bg-[#0f2f3a]", accent: "text-sky", chip: "bg-sky/20 text-sky", color: "#8EB7C2" },
  clothing: { card: "bg-[#2f2236]", accent: "text-lavender", chip: "bg-lavender/20 text-lavender", color: "#D6B6D9" },
} as const;

export default function Landing() {
  return (
    <>
      <SiteHeader overlay />
      <main id="main">
        <Hero />

        {/* About */}
        <section aria-labelledby="about-h" className="organic-bg py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 md:grid-cols-2 md:px-6">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest">About ECHO</p>
              <h2 id="about-h" className="font-display text-4xl font-semibold leading-tight md:text-5xl">
                Every action leaves an echo.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-ink-soft">
                What we eat, what we buy, and what we throw away may seem insignificant on their own. Together, these choices create patterns of consumption and waste that shape our environment. ECHO helps us recognise those patterns and discover where change can begin.
              </p>
              <p className="mt-4 leading-relaxed text-ink-soft">
                ECHO makes everyday consumption and waste visible through interactive data, a personal score across food, plastic and clothing, and practical suggestions that fit real budgets, real households and the infrastructure we actually have.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">
                {[
                  [`${Math.round((66 / 70) * 100)}%`, "of survey respondents would change with personal suggestions"],
                  ["3", "everyday categories: food, plastic, clothing"],
                  ["~5 min", "to your first score, then 90 seconds a week"],
                ].map(([n, l]) => (
                  <div key={l}>
                    <div className="font-display text-3xl font-semibold text-forest">{n}</div>
                    <div className="mt-1 text-xs leading-snug text-ink-mute">{l}</div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[0.7rem] text-ink-mute">Survey: {SURVEY.responses} responses, {SURVEY.period}. Mostly urban students; not a national sample.</p>
            </div>
            <RippleIllustration />
          </div>
        </section>

        {/* India */}
        <section id="india" aria-labelledby="india-h" className="scroll-mt-16 bg-moss py-20 text-ivory md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <div className="max-w-3xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-sage">India&apos;s environmental reality</p>
              <h2 id="india-h" className="font-display text-4xl font-semibold leading-tight md:text-5xl">
                One country. Millions of everyday choices.
              </h2>
              <p className="mt-5 text-lg text-ivory/75">
                Three reported national figures. Each has its own unit and scope, so we show them separately. These are published annual totals, not live measurements.
              </p>
            </div>
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {NATIONAL_STATS.map((s) => {
                const st = STAT_STYLE[s.id];
                return (
                  <article key={s.id} className={cn("flex flex-col rounded-3xl p-7 ring-1 ring-ivory/10", st.card)}>
                    <span className={cn("self-start rounded-full px-3 py-1 text-xs font-semibold", st.chip)}>{s.category}</span>
                    <p className="mt-6 flex items-baseline gap-2">
                      <span className={cn("font-display text-7xl font-semibold leading-none tracking-tight md:text-8xl", st.accent)}>{s.display}</span>
                    </p>
                    <p className="mt-2 font-medium text-ivory">{s.unit}</p>
                    <p className="mt-1 text-xs text-ivory/60">{s.year}</p>
                    <p className="mt-5 text-sm leading-relaxed text-ivory/80">{s.interpretation}</p>
                    <div className="mt-6 rounded-2xl bg-black/15 p-4">
                      {s.id === "food" ? <FoodComparison dark /> : <DailyUnits millionTonnes={s.value} color={st.color} label={s.category.toLowerCase()} dark />}
                    </div>
                    <p className="mt-5 text-sm italic text-ivory/85">{s.analogy}</p>
                    <p className="mt-4 text-xs text-ivory/55">Scope: {s.scope}</p>
                    <div className="mt-auto pt-6">
                      <a href={s.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-ivory underline decoration-ivory/30 underline-offset-4 hover:decoration-ivory">
                        Source: {s.source.publisher} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-10">
              <LinkButton href="/explore" variant="light">
                Explore India&apos;s Consumption Story <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-h" className="bg-ivory py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest">How ECHO works</p>
            <h2 id="how-h" className="max-w-2xl font-display text-4xl font-semibold leading-tight md:text-5xl">
              From awareness to action, one week at a time.
            </h2>
            <ol className="mt-14 grid gap-6 md:grid-cols-3">
              {[
                { n: "01", t: "Record", d: "Answer simple questions about everyday consumption and waste. One question per screen, no long forms.", icon: ClipboardList, bg: "bg-terracotta-soft", c: "text-[#9A4A28]" },
                { n: "02", t: "Understand", d: "Receive your personalised ECHO Score and explore exactly what shaped it, indicator by indicator.", icon: LineChart, bg: "bg-sky-soft", c: "text-[#0F5A8E]" },
                { n: "03", t: "Improve", d: "Set achievable goals, discover low-cost alternatives, and watch your progress with a 90-second weekly check-in.", icon: Sprout, bg: "bg-lavender-soft", c: "text-[#7E4482]" },
              ].map((s, i) => (
                <li key={s.n} className="group relative rounded-3xl bg-paper p-8 shadow-soft ring-1 ring-line/70 transition hover:-translate-y-1 hover:shadow-lift">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-5xl font-semibold text-line">{s.n}</span>
                    <span className={cn("relative grid h-14 w-14 place-items-center rounded-2xl", s.bg, s.c)}>
                      <span aria-hidden className={cn("absolute inset-0 rounded-2xl", s.bg, "motion-safe:animate-ripple")} style={{ animationDelay: `${i * 0.6}s` }} />
                      <s.icon className="relative h-6 w-6" aria-hidden />
                    </span>
                  </div>
                  <h3 className="mt-8 font-display text-2xl font-semibold">{s.t}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA */}
        <section aria-labelledby="cta-h" className="relative overflow-hidden bg-forest py-24 text-center text-ivory">
          <svg aria-hidden className="absolute left-1/2 top-1/2 -z-0 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 opacity-15" viewBox="0 0 100 100">
            {[10, 18, 26, 34, 42, 50].map((r) => (
              <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#B9D9AF" strokeWidth="0.3" />
            ))}
          </svg>
          <div className="relative mx-auto max-w-2xl px-4">
            <h2 id="cta-h" className="font-display text-4xl font-semibold md:text-6xl">
              Ready to see your ECHO?
            </h2>
            <p className="mt-4 text-lg text-ivory/80">No account needed. Your answers stay in this browser unless you choose otherwise.</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <LinkButton href="/start" variant="light" size="lg">
                Start My Journey <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <Link href="/start?demo=1" className="inline-flex h-13 items-center rounded-full px-6 font-semibold text-ivory underline decoration-ivory/40 underline-offset-4 hover:decoration-ivory">
                or explore a demo
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
