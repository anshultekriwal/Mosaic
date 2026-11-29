"use client";

import { useState } from "react";
import { Leaf } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";

/**
 * Each ring is a scale at which individual choices add up, labelled with a
 * figure. The first three rings scale UNEP's estimate of 55 kg of household
 * food waste per person per year; the outer ring is India's daily solid waste.
 */
const RINGS = [
  { r: 78, label: "You", stat: "≈150 g", unit: "of food wasted at home, every day", text: "One person: about 150 g of household food waste a day, or 55 kg a year.", color: "#244B3B" },
  { r: 138, label: "Your household", stat: "≈220 kg", unit: "of food waste a year, for a family of four", text: "A family of four: about 220 kg of food waste a year.", color: "#B85A33" },
  { r: 198, label: "Your city", stat: "≈55,000 t", unit: "a year, for a city of 10 lakh people", text: "A city of 10 lakh people: about 55,000 tonnes of household food waste a year.", color: "#1266A0" },
  { r: 258, label: "India", stat: "≈1.85 lakh t", unit: "of solid waste generated every day", text: "India as a whole: approximately 1.85 lakh tonnes of solid waste every day.", color: "#8A5A8F" },
];

export function RippleIllustration() {
  const [active, setActive] = useState(0);
  return (
    <figure className="relative mx-auto w-full max-w-[580px]">
      <svg viewBox="0 0 560 560" className="w-full" role="img" aria-label="Four rings spreading out from a leaf: you, your household, your city and India, each labelled with a waste figure.">
        <defs>
          <radialGradient id="rip-bg">
            <stop offset="0" stopColor="#B9D9AF" stopOpacity="0.5" />
            <stop offset="1" stopColor="#B9D9AF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="280" cy="280" r="275" fill="url(#rip-bg)" />
        {RINGS.map((ring, i) => (
          <g key={ring.label} onMouseEnter={() => setActive(i)} style={{ cursor: "pointer" }}>
            <circle cx="280" cy="280" r={ring.r} fill="none" stroke={ring.color} strokeWidth={active === i ? 3 : 1.5} opacity={active >= i ? 0.95 : 0.35} style={{ transition: "all .4s" }} />
            <rect x={280 - 62} y={280 - ring.r - 15} width="124" height="30" rx="15" fill="#FFFDF8" stroke={ring.color} strokeOpacity={active === i ? 1 : 0.4} />
            <text x="280" y={280 - ring.r + 5} textAnchor="middle" fontSize="13.5" fontFamily="Oswald, 'Arial Narrow', sans-serif" fontWeight="600" fill={ring.color}>
              {ring.stat}
            </text>
            <text x="280" y={280 + ring.r - 8} textAnchor="middle" fontSize="12" fontFamily="Georgia, serif" fill="#4C5F58" opacity={active >= i ? 1 : 0.5}>
              {ring.label}
            </text>
          </g>
        ))}
        <circle cx="280" cy="280" r="44" fill="#F8F6EF" stroke="#244B3B" strokeOpacity="0.2" />
        <Leaf transform="translate(280 280) rotate(35) scale(3.6)" />
      </svg>
      <figcaption className="mt-3">
        <div role="tablist" aria-label="Scale of impact" className="flex flex-wrap justify-center gap-2">
          {RINGS.map((r, i) => (
            <button
              key={r.label}
              role="tab"
              type="button"
              aria-selected={active === i}
              onClick={() => setActive(i)}
              className={cn("rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition", active === i ? "bg-sage text-moss ring-[#7FB26F]" : "bg-paper text-ink-soft ring-line")}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-ink" aria-live="polite">
          <strong>{RINGS[active].stat}</strong> {RINGS[active].unit}
        </p>
        <p className="mt-1 text-center text-xs text-ink-mute">
          You, household and city are illustrative, scaled from UNEP&apos;s estimate of 55 kg of household food waste per person per year. India&apos;s figure is total solid waste.
        </p>
      </figcaption>
    </figure>
  );
}
