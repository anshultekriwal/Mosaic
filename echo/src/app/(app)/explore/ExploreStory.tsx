"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Building2, Milk, Shirt, User, UtensilsCrossed, Eye } from "lucide-react";
import { NATIONAL_STATS, INDIA_POPULATION_ASSUMPTION, perDayTonnes, type NationalStat } from "@/lib/content/india";
import { FoodComparison } from "@/components/india/StatViz";
import { FoodScene, PlasticScene, ClothingScene } from "@/components/landing/HeroScenes";
import { PhotoOr } from "@/components/Photo";
import { PHOTOS, type PhotoKey } from "@/lib/content/photos";
import { Counter, Disclosure } from "@/components/ui";
import { ReadyCta } from "@/components/landing/ReadyCta";
import { cn } from "@/lib/cn";

type Id = NationalStat["id"];

const CH: Record<Id, {
  name: string;
  tagline: string;
  icon: typeof UtensilsCrossed;
  tile: string;
  tileText: string;
  box: string;
  boxInk: string;
  accent: string;
  color: string;
  Scene: () => React.ReactNode;
  photos: [PhotoKey, PhotoKey];
  title: string;
  story: string[];
  structural: string;
}> = {
  food: {
    name: "Food",
    tagline: "What we waste",
    icon: UtensilsCrossed,
    tile: "bg-[#4A2619]",
    tileText: "text-terracotta",
    box: "bg-terracotta-soft",
    boxInk: "text-[#7A3518]",
    accent: "text-[#B85A33]",
    color: "#B85A33",
    Scene: FoodScene,
    photos: ["explore-food-1", "explore-food-2"],
    title: "What we buy, what we eat, what we waste",
    story: [
      "Food waste often occurs due to the gap between what we buy and what we actually consume. Fresh produce spoils before it can be used, leftovers are forgotten at the back of the fridge, and plates are filled with more food than we can finish.",
      "Each of these moments may seem small, but repeated across millions of households, they contribute to a much larger problem.",
    ],
    structural: "Household waste is also shaped by things individuals don't control: how fresh produce is when it reaches us, pack sizes, and whether wet waste is collected separately for composting.",
  },
  plastic: {
    name: "Plastic",
    tagline: "What we discard",
    icon: Milk,
    tile: "bg-[#0F2F3A]",
    tileText: "text-sky",
    box: "bg-sky-soft",
    boxInk: "text-[#0C4A75]",
    accent: "text-[#1266A0]",
    color: "#1266A0",
    Scene: PlasticScene,
    photos: ["explore-plastic-1", "explore-plastic-2"],
    title: "Convenient to use, difficult to get rid of",
    story: [
      "Single-use plastic is built around convenience: a bottle grabbed on the go, a bag picked up at the counter, or a container for tonight's food delivery. Often, it is used for just a few minutes before being thrown away.",
      "But what happens after we discard it is far more complicated. Whether plastic can be recycled depends on several factors: it needs to be properly collected, kept clean and separated from wet waste, and processed through a system equipped to handle it. Without these systems in place, much of the plastic we discard never makes it to recycling.",
    ],
    structural: "Much plastic is unavoidable for individuals: products come packaged, and recycling depends on municipal collection, sorting capacity and producers taking responsibility for their packaging.",
  },
  clothing: {
    name: "Textiles",
    tagline: "What we leave behind",
    icon: Shirt,
    tile: "bg-[#33243B]",
    tileText: "text-lavender",
    box: "bg-lavender-soft",
    boxInk: "text-[#5E2F62]",
    accent: "text-[#8A5A8F]",
    color: "#8A5A8F",
    Scene: ClothingScene,
    photos: ["explore-textiles-1", "explore-textiles-2"],
    title: "Buying more, wearing less",
    story: [
      "Clothes have become more affordable, while fashion trends move faster than ever. As a result, garments are bought more frequently and worn fewer times before being discarded or left unused in our wardrobes.",
      "But textile waste begins long before clothes reach the shops. In factories and cutting rooms, large amounts of fabric are discarded as offcuts and rejected pieces, often before a garment is even made.",
    ],
    structural: "A large share of textile waste is created during manufacturing. Recycling blended fabrics at scale also needs infrastructure that is still developing.",
  },
};

export function ExploreStory() {
  return (
    <div className="justify-paras">
      <header className="bg-moss text-ivory">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">Explore India</p>
          <h1 className="mt-3 font-display font-semibold sm:whitespace-nowrap t-title">India&apos;s Consumption Story</h1>
          <div className="mt-6 max-w-3xl space-y-4 leading-relaxed text-ivory/85">
            <p>
              Every day, millions of choices shape what we consume and what we throw away. From the food on our plates to the plastic in our packaging and the clothes in our wardrobes, our everyday habits contribute to India&apos;s growing waste challenge.
            </p>
            <p>
              Explore three important areas of consumption to understand the scale of the problem, where the waste comes from, and what happens after we discard it. Because before we can change our habits, we need to understand their impact.
            </p>
          </div>
          <nav aria-label="Chapters" className="mt-10 grid gap-3 sm:grid-cols-3">
            {NATIONAL_STATS.map((s, i) => {
              const c = CH[s.id];
              return (
                <a key={s.id} href={`#${s.id}`} className={cn("group flex items-center gap-4 rounded-2xl p-4 ring-1 ring-ivory/10 transition hover:-translate-y-0.5 hover:ring-ivory/40", c.tile)}>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ivory/10">
                    <c.icon className={cn("h-6 w-6", c.tileText)} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-xs text-ivory/60">Chapter {i + 1}</span>
                    <span className={cn("block font-display text-xl font-semibold", c.tileText)}>{c.name}</span>
                    <span className="block text-sm text-ivory/80">{c.tagline}</span>
                  </span>
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      {NATIONAL_STATS.map((s, idx) => (
        <Chapter key={s.id} s={s} idx={idx} />
      ))}

      <ReadyCta />
    </div>
  );
}

function Chapter({ s, idx }: { s: NationalStat; idx: number }) {
  const c = CH[s.id];
  const hasSecond = Boolean(PHOTOS[c.photos[1]]);
  const perPersonKg = ((s.value * (s.id === "food" ? 1 : 1e9)) / INDIA_POPULATION_ASSUMPTION).toFixed(1);
  return (
    <section id={s.id} aria-labelledby={`${s.id}-h`} className={cn("scroll-mt-28 py-16 md:py-24", idx % 2 ? "bg-paper" : "bg-ivory")}>
      <div className="mx-auto max-w-6xl px-4">
        <p className={cn("text-xs font-semibold uppercase tracking-[0.18em]", c.accent)}>
          Chapter {idx + 1} · {c.name} · {c.tagline}
        </p>
        <h2 id={`${s.id}-h`} className="mt-3 font-display font-semibold t-title">
          {c.title}
        </h2>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className={cn("font-display font-semibold leading-none", c.accent)}>
              <span className="text-7xl md:text-8xl">{s.amount.split(" ")[0]}</span> <span className="text-3xl">{s.amount.split(" ").slice(1).join(" ")}</span>
            </p>
            <p className="mt-3 font-semibold">{s.cardLabel}</p>
            <p className="text-sm text-ink-mute">{s.meta}</p>
            {s.note && <p className={cn("mt-4 rounded-xl px-4 py-3 font-semibold", c.box, c.boxInk)}>{s.note}</p>}
            <div className="mt-6 space-y-3 leading-relaxed text-ink-soft">
              {c.story.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <div className={cn("grid gap-3", hasSecond && "grid-rows-[1fr_auto]")}>
            <div className="aspect-[16/10] overflow-hidden rounded-3xl shadow-lift">
              <PhotoOr k={c.photos[0]} fallback={<c.Scene />} />
            </div>
            {hasSecond && (
              <div className="aspect-[16/7] overflow-hidden rounded-3xl shadow-soft">
                <PhotoOr k={c.photos[1]} fallback={null} />
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          <div className={cn("rounded-3xl p-6", c.box)}>
            <h3 className={cn("flex items-center gap-2 font-display text-xl font-semibold", c.boxInk)}>
              <Eye className="h-5 w-5" aria-hidden /> In perspective
            </h3>
            <div className="mt-4">{s.id === "food" ? <FoodPerspective /> : <DailyGrid s={s} color={c.color} />}</div>
            {s.id !== "food" && (
              <p className="mt-4 text-sm text-ink-soft">
                <strong className="text-ink">Illustrative national per-capita equivalent:</strong> about {perPersonKg} kg per person per year (national total ÷ about 1.43 billion people). It does not mean every individual generates this much, and it does not measure anyone&apos;s habits.
              </p>
            )}
          </div>
          <div className={cn("rounded-3xl p-6", c.box)}>
            <h3 className={cn("flex items-center gap-2 font-display text-xl font-semibold", c.boxInk)}>
              <User className="h-5 w-5" aria-hidden /> What individuals can control
            </h3>
            <ul className="mt-3 space-y-2">
              {s.individual.map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c.color }} />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className={cn("rounded-3xl p-6", c.box)}>
            <h3 className={cn("flex items-center gap-2 font-display text-xl font-semibold", c.boxInk)}>
              <Building2 className="h-5 w-5" aria-hidden /> What systems need to change
            </h3>
            <ul className="mt-3 space-y-2">
              {s.systems.map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c.color }} />
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-ink-soft">{c.structural}</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-paper p-4 ring-1 ring-line">
          <Disclosure summary={<span className="text-sm">Sources and scope</span>}>
            <dl className="space-y-2 text-sm text-ink-soft">
              <div>
                <dt className="font-semibold text-ink">What the figure includes</dt>
                <dd>{s.about.includes}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Year</dt>
                <dd>{s.about.period}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Household or national</dt>
                <dd>{s.about.level}</dd>
              </div>
              {s.id !== "food" && (
                <div>
                  <dt className="font-semibold text-ink">About the truck comparison</dt>
                  <dd>{s.analogy} This is an illustrative comparison, not a literal count of trucks.</dd>
                </div>
              )}
            </dl>
            <a href={s.source.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-forest underline underline-offset-4">
              {s.source.publisher}: {s.source.name} <ArrowUpRight className="h-4 w-4" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Disclosure>
        </div>
      </div>
    </section>
  );
}

/** Food: the comparison bar plus an interactive household-size calculator (illustrative). */
function FoodPerspective() {
  const [size, setSize] = useState(4);
  return (
    <div>
      <FoodComparison />
      <div className="mt-5 border-t border-[#E8C4B3] pt-4">
        <p className="text-sm font-semibold text-ink">At the national average, a household of</p>
        <div className="mt-2 flex items-center gap-3">
          <Counter size="sm" label="Household size" value={size} onChange={setSize} min={1} max={12} unit={size === 1 ? "person" : "people"} />
        </div>
        <p className="mt-3 text-ink">
          would waste about <AnimatedValue value={55 * size} suffix=" kg" className="font-display text-2xl font-semibold text-[#B85A33]" /> of food a year, or{" "}
          <strong>{Math.round((55 * size * 1000) / 365)} g a day</strong>.
        </p>
        <p className="mt-1 text-xs text-ink-mute">Illustrative: 55 kg per person per year × household size.</p>
      </div>
    </div>
  );
}

/** Plastic and textiles: one square per 100 tonnes a day, filling in as it scrolls into view, with a live counter. */
function DailyGrid({ s, color }: { s: NationalStat; color: string }) {
  const perDay = perDayTonnes(s.value);
  const units = Math.round(perDay / 100);
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (reduce) return setShown(units);
      let n = 0;
      const t = setInterval(() => {
        n = Math.min(units, n + 4);
        setShown(n);
        if (n >= units) clearInterval(t);
      }, 16);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [units]);
  return (
    <div ref={ref}>
      <p className="text-ink">
        <AnimatedValue value={shown * 100} className="font-display text-3xl font-semibold" style={{ color }} /> <span className="text-sm">tonnes a day</span>
      </p>
      <div className="mt-3 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]" role="img" aria-label={`${units} squares, each 100 tonnes a day: about ${perDay.toLocaleString("en-IN")} tonnes a day.`}>
        {Array.from({ length: units }, (_, i) => (
          <span
            key={i}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className="aspect-square rounded-[2px] transition-opacity duration-300"
            style={{ background: color, opacity: i < shown ? (hover === i ? 0.55 : 1) : 0.12 }}
          />
        ))}
      </div>
      <p className="mt-2 h-4 text-xs text-ink-soft" aria-live="polite">
        {hover != null ? `Square ${hover + 1}: tonnes ${(hover * 100).toLocaleString("en-IN")}–${((hover + 1) * 100).toLocaleString("en-IN")} of today's ${perDay.toLocaleString("en-IN")}` : "Hover a square: each one is 100 tonnes."}
      </p>
      <p className="mt-1 text-xs text-ink-mute">Each square = 100 tonnes a day. Daily figures are the annual estimate ÷ 365.</p>
    </div>
  );
}

function AnimatedValue({ value, suffix = "", className, style }: { value: number; suffix?: string; className?: string; style?: React.CSSProperties }) {
  const [v, setV] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const a = from.current;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 500);
      setV(Math.round(a + (value - a) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span className={cn("tabular", className)} style={style}>
      {v.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}
