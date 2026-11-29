"use client";

import { cn } from "@/lib/cn";

const TICKS = [0, 250, 500, 750, 1000, 1500, 2000];
const MAX = 2000;
const REFERENCES = [
  { g: 150, label: "1 katori of rice", row: 0 },
  { g: 400, label: "1 full plate", row: 1 },
  { g: 1000, label: "1 kg bag of atta", row: 0 },
];

/**
 * A measuring scale for weekly household food waste: a precise slider over a
 * graduated rule, everyday reference portions marked on it, and an exact
 * grams field. `value` null means "Not sure".
 */
export function WasteScale({ value, onChange, householdSize }: { value: number | null; onChange: (g: number) => void; householdSize: number }) {
  const pct = value == null ? 0 : Math.min(1, value / MAX) * 100;
  return (
    <div className="rounded-2xl bg-paper p-5 ring-1 ring-line md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-mute">Household food waste, per week</p>
          <p className="mt-1 font-display text-5xl font-semibold tabular text-ink">
            {value == null ? "–" : value.toLocaleString("en-IN")}
            <span className="ml-1 text-2xl text-ink-mute">g</span>
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          Exact amount
          <input
            type="number"
            min={0}
            max={10000}
            step="any"
            inputMode="numeric"
            value={value ?? ""}
            placeholder="grams"
            onChange={(e) => e.target.value !== "" && onChange(Math.max(0, Math.min(10000, Math.round(Number(e.target.value)))))}
            className="input w-28 text-right tabular"
            aria-label="Exact household food waste in grams per week"
          />
          g
        </label>
      </div>

      <div className="relative mx-3 mt-8 pb-20">
        {/* graduated rule */}
        <div className="relative h-3 rounded-full bg-sand">
          <div className="absolute inset-y-0 left-0 rounded-full bg-[#B85A33] transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        <input
          type="range"
          min={0}
          max={MAX}
          step={10}
          value={value ?? 0}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-x-0 -top-1.5 h-6 w-full cursor-pointer opacity-0"
          aria-label="Household food waste per week"
          aria-valuetext={value == null ? "Not set" : `${value} grams per week`}
        />
        {value != null && (
          <span className="pointer-events-none absolute -top-2 h-7 w-7 -translate-x-1/2 rounded-full border-4 border-paper bg-[#B85A33] shadow-soft transition-[left] duration-300" style={{ left: `${pct}%` }} aria-hidden />
        )}
        {TICKS.map((t) => (
          <span key={t} className="absolute top-4 -translate-x-1/2 text-center" style={{ left: `${(t / MAX) * 100}%` }} aria-hidden>
            <span className="mx-auto block h-2 w-px bg-ink-mute" />
            <span className="mt-0.5 block whitespace-nowrap text-[0.7rem] tabular text-ink-mute">{t >= 1000 ? `${t / 1000} kg` : `${t} g`}</span>
          </span>
        ))}
        {REFERENCES.map((r) => (
          <button
            key={r.g}
            type="button"
            onClick={() => onChange(r.g)}
            className={cn("absolute -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.7rem] ring-1 transition", r.row ? "top-[4.6rem]" : "top-10", value === r.g ? "bg-sage ring-[#7FB26F] text-moss" : "bg-ivory text-ink-soft ring-line hover:ring-forest/40")}
            style={{ left: `${(r.g / MAX) * 100}%` }}
          >
            ▲ {r.label}
          </button>
        ))}
      </div>

      <div className="mt-2 grid gap-3 rounded-xl bg-ivory p-4 text-sm sm:grid-cols-2" aria-live="polite">
        <p>
          <span className="block text-ink-mute">Per person</span>
          <strong className="font-display text-2xl tabular">{value == null ? "–" : `${Math.round(value / householdSize)} g`}</strong>
          <span className="text-ink-soft"> a week, shared across {householdSize} {householdSize === 1 ? "person" : "people"}</span>
        </p>
        <p>
          <span className="block text-ink-mute">In everyday terms</span>
          <strong className="text-ink">{value == null ? "Not set yet" : value === 0 ? "Almost nothing" : `About ${(value / 150).toFixed(value < 150 ? 1 : 0)} katoris of cooked rice`}</strong>
          <span className="text-ink-soft"> (1 katori ≈ 150 g)</span>
        </p>
      </div>
    </div>
  );
}
