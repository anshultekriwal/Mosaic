import { FOOD_WASTE_COMPARISON, perDayTonnes } from "@/lib/content/india";
import { cn } from "@/lib/cn";

/** Two bars, same source and unit (UNEP Food Waste Index 2024, kg per person per year, households). */
export function FoodComparison({ dark = false }: { dark?: boolean }) {
  const max = 100;
  return (
    <figure>
      <p className={cn("mb-2 text-xs font-semibold uppercase tracking-[0.12em]", dark ? "text-ivory/70" : "text-ink-mute")}>A global comparison</p>
      <div className="space-y-3">
        {FOOD_WASTE_COMPARISON.map((d, i) => (
          <div key={d.label}>
            <div className={cn("mb-1 flex justify-between text-sm", dark ? "text-ivory/85" : "text-ink")}>
              <span>{d.label}</span>
              <span className="tabular font-semibold">{d.value} kg</span>
            </div>
            <div className={cn("h-3 rounded-full", dark ? "bg-ivory/10" : "bg-sand")}>
              <div className="h-3 rounded-full" style={{ width: `${(d.value / max) * 100}%`, background: i === 0 ? "#B85A33" : "#9B958C" }} />
            </div>
          </div>
        ))}
      </div>
      <figcaption className={cn("mt-2 text-xs", dark ? "text-ivory/60" : "text-ink-mute")}>Household food waste, kg per person per year (2022 estimates).</figcaption>
    </figure>
  );
}

/**
 * Unit chart with a fixed grid (20 columns, same size and spacing for every
 * category). One square = 100 tonnes a day, so the number of squares is the
 * daily figure, calculated from the annual estimate.
 */
export function DailyUnits({ millionTonnes, color, label, dark = false }: { millionTonnes: number; color: string; label: string; dark?: boolean }) {
  const perDay = perDayTonnes(millionTonnes);
  const units = Math.round(perDay / 100);
  return (
    <figure>
      <p className={cn("mb-2 text-xs font-semibold uppercase tracking-[0.12em]", dark ? "text-ivory/70" : "text-ink-mute")}>One day of {label}</p>
      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]" role="img" aria-label={`${units} squares, each 100 tonnes: about ${perDay.toLocaleString("en-IN")} tonnes of ${label} a day.`}>
        {Array.from({ length: units }, (_, i) => (
          <span key={i} className="aspect-square rounded-[2px]" style={{ background: color }} />
        ))}
      </div>
      <figcaption className={cn("mt-2 text-xs", dark ? "text-ivory/60" : "text-ink-mute")}>
        Each square = 100 tonnes a day. {units} squares ≈ {perDay.toLocaleString("en-IN")} tonnes a day, calculated from the annual estimate (÷ 365).
      </figcaption>
    </figure>
  );
}
