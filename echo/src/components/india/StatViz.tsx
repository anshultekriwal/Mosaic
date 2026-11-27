import { FOOD_WASTE_COMPARISON, perDayTonnes } from "@/lib/content/india";
import { cn } from "@/lib/cn";

/** Two bars, same source and unit (UNEP FWI 2024, kg per capita per year, households). */
export function FoodComparison({ dark = false }: { dark?: boolean }) {
  const max = 100;
  return (
    <figure>
      <div className="space-y-3">
        {FOOD_WASTE_COMPARISON.map((d, i) => (
          <div key={d.label}>
            <div className={cn("mb-1 flex justify-between text-sm", dark ? "text-ivory/85" : "text-ink-soft")}>
              <span>{d.label}</span>
              <span className="tabular font-semibold">{d.value} kg</span>
            </div>
            <div className={cn("h-4 rounded-r", dark ? "bg-ivory/10" : "bg-sand")}>
              <div className="h-4 rounded-r" style={{ width: `${(d.value / max) * 100}%`, background: i === 0 ? "#B85A33" : dark ? "#d9c7bc" : "#9b8f86" }} />
            </div>
          </div>
        ))}
      </div>
      <figcaption className={cn("mt-2 text-xs", dark ? "text-ivory/60" : "text-ink-mute")}>Household food waste, kg per person per year. Source: UNEP Food Waste Index 2024.</figcaption>
    </figure>
  );
}

/**
 * Unit chart: each icon is 100 tonnes per day, i.e. ten 10-tonne trucks.
 * Pure arithmetic on the reported annual total.
 */
export function DailyUnits({ millionTonnes, color, label, dark = false }: { millionTonnes: number; color: string; label: string; dark?: boolean }) {
  const perDay = perDayTonnes(millionTonnes);
  const units = Math.round(perDay / 100);
  return (
    <figure>
      <div className="flex flex-wrap gap-[3px]" role="img" aria-label={`${units} squares, each representing 100 tonnes per day, about ${perDay.toLocaleString("en-IN")} tonnes of ${label} every day.`}>
        {Array.from({ length: units }, (_, i) => (
          <span key={i} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: color, opacity: 0.55 + ((i * 37) % 45) / 100 }} />
        ))}
      </div>
      <figcaption className={cn("mt-3 text-xs", dark ? "text-ivory/60" : "text-ink-mute")}>
        Each square = 100 tonnes a day. Total ≈ {perDay.toLocaleString("en-IN")} tonnes per day (annual total ÷ 365).
      </figcaption>
    </figure>
  );
}
