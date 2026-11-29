import { ArrowRight, ClipboardList, LineChart, Sprout } from "lucide-react";
import { Hero } from "@/components/landing/Hero";
import { Footer, SiteHeader } from "@/components/shell/Nav";
import { LinkButton } from "@/components/ui";
import { StatCard } from "@/components/india/StatCard";
import { RippleIllustration } from "@/components/landing/Ripple";
import { ReadyCta } from "@/components/landing/ReadyCta";
import { NATIONAL_STATS } from "@/lib/content/india";
import { cn } from "@/lib/cn";

export default function Landing() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />

        {/* About */}
        <section aria-labelledby="about-h" className="bg-paper py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 md:px-6 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest">About ECHO</p>
              <h2 id="about-h" className="font-display text-4xl font-semibold leading-tight whitespace-nowrap md:text-5xl">
                Every choice has an impact
              </h2>
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
                <p>
                  We consume, purchase and discard things, on a daily basis, often without thinking about where they come from or where they end up. Together, these everyday habits contribute to a growing environmental challenge. India generates approximately 1.85 lakh tonnes of solid waste every day.
                </p>
                <p>
                  ECHO was created to help you recognise the impact of these everyday choices and understand where you can make a difference. By tracking your consumption across food, plastic and clothing, the platform gives you a personalised sustainability score and insights into your habits. It also helps you identify areas for improvement and set achievable weekly goals to gradually reduce your waste and consume more consciously.
                </p>
                <p>
                  Sustainability isn&apos;t about changing everything overnight. It&apos;s about becoming more aware, making better choices and staying consistent. One small step may seem insignificant, but millions of them can create a much bigger ECHO.
                </p>
              </div>
            </div>
            <RippleIllustration />
          </div>
        </section>

        {/* India */}
        <section id="india" aria-labelledby="india-h" className="scroll-mt-28 organic-bg py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest">India&apos;s environmental reality</p>
            <h2 id="india-h" className="font-display text-3xl font-semibold leading-tight md:text-4xl xl:text-[2.75rem] xl:whitespace-nowrap">
              <span className="text-[#111A17]">The scale of what we consume</span> <span className="text-forest">The cost of what we discard</span>
            </h2>
            <p className="mt-5 max-w-3xl text-lg text-ink-soft">
              From the food we throw away to the plastic and textiles we discard, everyday consumption leaves behind a significant environmental footprint. Here&apos;s what the numbers tell us about India.
            </p>
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {NATIONAL_STATS.map((s) => (
                <StatCard key={s.id} s={s} />
              ))}
            </div>
            <div className="mt-14 rounded-3xl bg-moss p-8 text-center text-ivory md:p-12">
              <p className="mx-auto max-w-2xl text-lg leading-relaxed text-ivory/85">
                Our collective waste footprint is shaped by countless everyday decisions. Understanding your own habits is the first step towards changing them.
              </p>
              <p className="mt-4 font-display text-2xl font-semibold md:text-3xl">Your choices matter. Let&apos;s find out what yours look like.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <LinkButton href="/start" size="lg">
                  Next: Explore Your Consumption Habits <ArrowRight className="h-4 w-4" />
                </LinkButton>
                <LinkButton href="/explore" variant="outline-light" size="lg">
                  Explore India&apos;s Consumption Story
                </LinkButton>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-h" className="bg-paper py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest">How ECHO works</p>
            <h2 id="how-h" className="font-display text-3xl font-semibold leading-tight md:text-5xl md:whitespace-nowrap">
              From awareness to action, one week at a time
            </h2>
            <ol className="mt-14 grid gap-6 md:grid-cols-3">
              {[
                { n: "01", t: "Record", d: "Answer simple questions about everyday consumption and waste, across three categories.", icon: ClipboardList, bg: "bg-terracotta-soft", c: "text-[#9A4A28]" },
                { n: "02", t: "Understand", d: "Receive your personalised ECHO Score and explore exactly what shaped it, indicator by indicator.", icon: LineChart, bg: "bg-sky-soft", c: "text-[#0F5A8E]" },
                { n: "03", t: "Improve", d: "Set achievable goals, discover low-cost alternatives, and watch your progress with a 90-second weekly check-in.", icon: Sprout, bg: "bg-lavender-soft", c: "text-[#7E4482]" },
              ].map((s, i) => (
                <li key={s.n} className="group relative rounded-3xl bg-ivory p-8 shadow-soft ring-1 ring-line/70 transition hover:-translate-y-1 hover:shadow-lift">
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

        <ReadyCta />
      </main>
      <Footer />
    </>
  );
}
