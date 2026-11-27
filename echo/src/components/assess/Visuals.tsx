"use client";

import { Shirt } from "lucide-react";
import { PLASTIC_ITEMS, type PlasticItem } from "@/lib/scoring/types";
import { cn } from "@/lib/cn";

/** A storage container whose fill rises with the grams selected (0–2,000 g shown). */
export function FoodContainer({ grams, max = 2000 }: { grams: number | null; max?: number }) {
  const level = grams == null ? 0 : Math.min(1, grams / max);
  const h = 210;
  const fillH = level * h;
  return (
    <svg viewBox="0 0 260 300" className="h-56 w-auto md:h-64" role="img" aria-label={grams == null ? "Empty container: amount not known" : `Container filled to about ${Math.round(level * 100)}% with ${grams} grams of food waste`}>
      <defs>
        <clipPath id="jar">
          <rect x="40" y="60" width="180" height={h} rx="26" />
        </clipPath>
        <linearGradient id="food-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9A27F" />
          <stop offset="1" stopColor="#B85A33" />
        </linearGradient>
        <pattern id="food-bits" width="26" height="22" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="3" fill="#fff" opacity="0.35" />
          <ellipse cx="18" cy="15" rx="5" ry="2" fill="#7a3a1c" opacity="0.35" />
        </pattern>
      </defs>
      <rect x="28" y="36" width="204" height="30" rx="12" fill="#244B3B" />
      <rect x="40" y="60" width="180" height={h} rx="26" fill="#FFFDF8" stroke="#E2DDCF" strokeWidth="3" />
      <g clipPath="url(#jar)">
        <g style={{ transform: `translateY(${h - fillH}px)`, transition: "transform .7s cubic-bezier(.2,.8,.2,1)" }}>
          <path d="M 30 60 q 30 -12 60 0 t 60 0 t 60 0 t 60 0 V 400 H 30 Z" fill="url(#food-fill)" />
          <rect x="30" y="66" width="220" height="330" fill="url(#food-bits)" />
        </g>
      </g>
      {[0.25, 0.5, 0.75].map((t) => (
        <g key={t}>
          <line x1="200" x2="220" y1={60 + h * (1 - t)} y2={60 + h * (1 - t)} stroke="#B9B2A0" strokeWidth="2" />
          <text x="236" y={64 + h * (1 - t)} fontSize="12" fill="#6B7A74" textAnchor="middle">
            {(max * t) / 1000}kg
          </text>
        </g>
      ))}
    </svg>
  );
}

const ITEM_META: Record<PlasticItem, { label: string; hint: string; color: string }> = {
  waterBottles: { label: "Water bottles", hint: "Single-use water bottles only", color: "#8EB7C2" },
  carryBags: { label: "Carry bags", hint: "Plastic bags from shops and vendors", color: "#B5D1D8" },
  cupsPlates: { label: "Cups & plates", hint: "Disposable cups, plates and bowls", color: "#E5D6B8" },
  foodPackaging: { label: "Takeaway & food packs", hint: "Delivery containers, food wrappers and packets", color: "#DB8B67" },
  beverages: { label: "Packaged drinks", hint: "Juice, soda, milk or other drink bottles, cartons, cans", color: "#D6B6D9" },
  cutlery: { label: "Cutlery & straws", hint: "Disposable spoons, forks, straws, stirrers", color: "#B9D9AF" },
};
export { ITEM_META as PLASTIC_ITEM_META };

function ItemIcon({ item, color }: { item: PlasticItem; color: string }) {
  const common = { fill: color, stroke: "#20342F", strokeWidth: 1.4, strokeOpacity: 0.45 };
  switch (item) {
    case "waterBottles":
      return <path d="M9 2h6v3c0 1 2 2 2 5v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10c0-3 2-4 2-5Z" {...common} />;
    case "carryBags":
      return (
        <>
          <path d="M5 8h14l-1 13H6Z" {...common} />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="#20342F" strokeOpacity={0.5} strokeWidth={1.4} />
        </>
      );
    case "cupsPlates":
      return <path d="M5 5h14l-2 16H7Z" {...common} />;
    case "foodPackaging":
      return (
        <>
          <path d="M3 9h18l-2 11H5Z" {...common} />
          <path d="M3 9l3-4h12l3 4" {...common} />
        </>
      );
    case "beverages":
      return <rect x="7" y="3" width="10" height="18" rx="2" {...common} />;
    case "cutlery":
      return <path d="M8 2v8a2 2 0 0 0 2 2v10M16 2c-2 2-2 6 0 8v12" fill="none" stroke={color === "#B9D9AF" ? "#5E8D52" : color} strokeWidth={2.4} strokeLinecap="round" />;
  }
}

/** Every item the person reports appears in a growing collection. */
export function PlasticCollection({ counts }: { counts: Partial<Record<PlasticItem, number | null>> }) {
  const items = PLASTIC_ITEMS.flatMap((k) => Array.from({ length: Math.min(40, counts[k] ?? 0) }, (_, i) => ({ k, i })));
  return (
    <div className="min-h-28 rounded-2xl bg-sky-soft/70 p-4 ring-1 ring-sky/40" role="img" aria-label={`${items.length} single-use items shown`}>
      {items.length === 0 ? (
        <p className="grid h-20 place-items-center text-sm text-ink-mute">Your week&apos;s single-use items will collect here.</p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {items.map(({ k, i }) => (
            <svg key={`${k}-${i}`} viewBox="0 0 24 24" className="h-7 w-7 animate-pop" aria-hidden>
              <ItemIcon item={k} color={ITEM_META[k].color} />
            </svg>
          ))}
        </div>
      )}
    </div>
  );
}

export function PlasticItemIcon({ item, className }: { item: PlasticItem; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-6 w-6", className)} aria-hidden>
      <ItemIcon item={item} color={ITEM_META[item].color} />
    </svg>
  );
}

const GARMENT_COLORS = ["#D6B6D9", "#B9D9AF", "#DB8B67", "#8EB7C2", "#E5D6B8", "#B572B8", "#9FBF92", "#C98A5C"];

/**
 * A clothing rail that fills as items are added. With `essential` set,
 * garments can be tapped to mark them as essential replacements.
 */
export function WardrobeRail({
  count,
  secondhand = 0,
  essential,
  onToggle,
}: {
  count: number;
  secondhand?: number;
  essential?: number;
  onToggle?: (i: number) => void;
}) {
  const total = Math.min(30, count + secondhand);
  return (
    <div className="rounded-2xl bg-lavender-soft/70 p-4 ring-1 ring-lavender/60">
      <div className="h-2 rounded-full bg-[#b8a58f]" aria-hidden />
      <ul className="flex min-h-36 flex-wrap gap-x-1 gap-y-3 pt-1" aria-label={`${count} new and ${secondhand} second-hand garments`}>
        {total === 0 && <li className="grid h-32 w-full place-items-center text-sm text-ink-mute">An empty rail. That counts too.</li>}
        {Array.from({ length: total }, (_, i) => {
          const isSecond = i >= count;
          const isEssential = essential != null && !isSecond && i < essential;
          const color = isSecond ? "#9FBF92" : GARMENT_COLORS[i % GARMENT_COLORS.length];
          const content = (
            <span className="flex flex-col items-center">
              <span className="h-3 w-px bg-[#8f8270]" aria-hidden />
              <Shirt className={cn("h-11 w-11 transition", essential != null && !isSecond && !isEssential && "opacity-60")} style={{ color, fill: color }} strokeWidth={1.2} aria-hidden />
              {essential != null && !isSecond && (
                <span className={cn("mt-0.5 rounded-full px-1.5 text-[0.6rem] font-bold", isEssential ? "bg-forest text-ivory" : "bg-paper text-ink-mute ring-1 ring-line")}>{isEssential ? "Need" : "Want"}</span>
              )}
              {isSecond && <span className="mt-0.5 rounded-full bg-sage px-1.5 text-[0.6rem] font-bold text-moss">2nd</span>}
            </span>
          );
          return (
            <li key={i} className="animate-pop" style={{ animationDelay: `${Math.min(i, 10) * 25}ms` }}>
              {onToggle && !isSecond ? (
                <button type="button" onClick={() => onToggle(i)} aria-label={`Garment ${i + 1}: ${isEssential ? "essential replacement" : "discretionary"}. Tap to change.`} className="rounded-lg p-0.5 hover:bg-paper/70">
                  {content}
                </button>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
