"use client";

import { ArrowUpRight, Milk, Shirt, UtensilsCrossed } from "lucide-react";
import { DailyUnits, FoodComparison } from "./StatViz";
import type { NationalStat } from "@/lib/content/india";
import { cn } from "@/lib/cn";

const STYLE = {
  food: { chip: "bg-terracotta-soft text-[#9A4A28]", amount: "text-[#B85A33]", icon: UtensilsCrossed, color: "#B85A33", n: "01", name: "Food" },
  plastic: { chip: "bg-sky-soft text-[#0F5A8E]", amount: "text-[#1266A0]", icon: Milk, color: "#1266A0", n: "02", name: "Plastic" },
  clothing: { chip: "bg-lavender-soft text-[#7E4482]", amount: "text-[#8A5A8F]", icon: Shirt, color: "#8A5A8F", n: "03", name: "Textiles" },
} as const;

/** One national statistic: figure, one takeaway, one visual, details on demand, source at the bottom. */
export function StatCard({ s }: { s: NationalStat }) {
  const st = STYLE[s.id];
  return (
    <article className="flex h-full flex-col rounded-2xl bg-paper p-6 shadow-soft ring-1 ring-line">
      <div className="flex items-center justify-between">
        <span className={cn("rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em]", st.chip)}>
          {st.n} · {st.name}
        </span>
        <st.icon className="h-5 w-5 text-ink-mute" aria-hidden />
      </div>
      <p className={cn("mt-5 font-display font-semibold leading-none", st.amount)}>
        <span className="text-5xl">{s.amount.split(" ")[0]}</span> <span className="text-2xl">{s.amount.split(" ").slice(1).join(" ")}</span>
      </p>
      <p className="mt-2 font-semibold text-ink">{s.cardLabel}</p>
      <p className="mt-1 text-sm text-ink-mute">{s.meta}</p>
      <div className="my-5 h-px bg-line" />
      <h3 className="font-display font-semibold t-card">What does this mean?</h3>
      <p className="mt-1 text-ink">{s.takeaway}</p>
      <div className="mb-6 mt-5">{s.id === "food" ? <FoodComparison /> : <DailyUnits millionTonnes={s.value} color={st.color} label={s.category.toLowerCase()} />}</div>
      <div className="mt-auto border-t border-line pt-4">
      <a href={s.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest">
        Source: {s.source.publisher} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      </div>
    </article>
  );
}
