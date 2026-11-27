import type { Metadata } from "next";
import { ArrowUpRight, Building2, User } from "lucide-react";
import { NATIONAL_STATS, INDIA_POPULATION_ASSUMPTION } from "@/lib/content/india";
import { DailyUnits, FoodComparison } from "@/components/india/StatViz";
import { FoodScene, PlasticScene, ClothingScene } from "@/components/landing/HeroScenes";
import { LinkButton } from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "India's Consumption Story" };

const STYLE = {
  food: { accent: "text-[#9A4A28]", soft: "bg-terracotta-soft", color: "#B85A33", Scene: FoodScene },
  plastic: { accent: "text-[#0F5A8E]", soft: "bg-sky-soft", color: "#1266A0", Scene: PlasticScene },
  clothing: { accent: "text-[#7E4482]", soft: "bg-lavender-soft", color: "#B572B8", Scene: ClothingScene },
} as const;

const STRUCTURAL = {
  food: "Household waste is shaped by things individuals don't control: how fresh produce is when it reaches us, pack sizes, and whether wet waste is collected separately for composting.",
  plastic: "Much plastic is unavoidable for individuals: products come packaged, and recycling depends on municipal collection, sorting capacity and producer responsibility for packaging.",
  clothing: "A large share of textile waste is created before clothes reach a shop, in cutting rooms and factories. Recycling blended fabrics at scale also needs infrastructure that is still developing.",
};

export default function ExplorePage() {
  return (
    <div>
      <header className="bg-moss text-ivory">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">Explore India</p>
          <h1 className="mt-3 max-w-3xl font-display text-5xl font-semibold leading-[1.05] md:text-7xl">India&apos;s Consumption Story</h1>
          <p className="mt-6 max-w-2xl text-lg text-ivory/80">
            Three everyday categories, three national numbers. Each is a reported annual total from a published source, with its own unit and scope, so we never stack them together.
          </p>
          <nav aria-label="Chapters" className="mt-8 flex flex-wrap gap-2">
            {NATIONAL_STATS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="rounded-full bg-ivory/10 px-4 py-2 text-sm font-semibold hover:bg-ivory/20">
                {s.category}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {NATIONAL_STATS.map((s, idx) => {
        const st = STYLE[s.id];
        const perPersonKg = s.id === "food" ? null : ((s.value * 1e9) / INDIA_POPULATION_ASSUMPTION).toFixed(1);
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className={cn("scroll-mt-16 py-16 md:py-24", idx % 2 ? "bg-paper" : "bg-ivory")}>
            <div className="mx-auto max-w-6xl px-4">
              <div className="grid items-center gap-10 md:grid-cols-2">
                <div className={cn(idx % 2 === 1 && "md:order-2")}>
                  <p className={cn("text-xs font-semibold uppercase tracking-[0.18em]", st.accent)}>
                    Chapter {idx + 1} · {s.category}
                  </p>
                  <h2 id={`${s.id}-h`} className="mt-3 font-display text-4xl font-semibold leading-tight md:text-5xl">
                    {s.headline}
                  </h2>
                  <p className="mt-6 flex items-baseline gap-3">
                    <span className={cn("font-display text-8xl font-semibold leading-none tracking-tight", st.accent)}>{s.display}</span>
                  </p>
                  <p className="mt-2 text-lg font-medium">{s.unit}</p>
                  <p className="text-sm text-ink-mute">{s.year}</p>
                  <p className="mt-5 leading-relaxed text-ink-soft">{s.interpretation}</p>
                </div>
                <div className={cn("relative aspect-[16/10] overflow-hidden rounded-3xl shadow-lift", idx % 2 === 1 && "md:order-1")}>
                  <st.Scene />
                </div>
              </div>

              <div className="mt-12 grid gap-5 lg:grid-cols-3">
                <div className={cn("rounded-3xl p-6", st.soft)}>
                  <h3 className="font-display text-xl font-semibold">In perspective</h3>
                  <div className="mt-4">{s.id === "food" ? <FoodComparison /> : <DailyUnits millionTonnes={s.value} color={st.color} label={s.category.toLowerCase()} />}</div>
                  <p className="mt-4 italic">{s.analogy}</p>
                  {perPersonKg && (
                    <p className="mt-3 text-sm text-ink-soft">
                      Divided across about 1.43 billion people, that&apos;s roughly {perPersonKg} kg per person per year. This is simple arithmetic on the national total, not anyone&apos;s personal footprint.
                    </p>
                  )}
                </div>
                <div className="rounded-3xl bg-paper p-6 ring-1 ring-line">
                  <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                    <User className="h-5 w-5 text-forest" aria-hidden /> What individuals can control
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    {s.individual.map((x) => (
                      <li key={x} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl bg-moss p-6 text-ivory">
                  <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                    <Building2 className="h-5 w-5 text-sage" aria-hidden /> What systems need to change
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-ivory/85">
                    {s.systems.map((x) => (
                      <li key={x} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                        {x}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-ivory/70">{STRUCTURAL[s.id]}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2 rounded-2xl bg-sand/60 p-4 text-sm md:flex-row md:items-center md:justify-between">
                <p className="text-ink-soft">
                  <strong className="text-ink">Scope:</strong> {s.scope}
                </p>
                <a href={s.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-forest underline underline-offset-4">
                  {s.source.name} <ArrowUpRight className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
          </section>
        );
      })}

      <section className="bg-forest py-16 text-center text-ivory">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="font-display text-4xl font-semibold">National totals are made of everyday choices.</h2>
          <p className="mt-3 text-ivory/80">Your ECHO shows the part you can see and change.</p>
          <LinkButton href="/start" variant="light" size="lg" className="mt-6">
            Discover My ECHO Score
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
