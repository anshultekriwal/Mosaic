"use client";

import { useState } from "react";
import { Leaf } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";

/**
 * The ECHO logo drawn large: the veined leaf at the centre and its ripples
 * opening to the right, with one extra ripple so there is a ring for every
 * level of impact. The outermost ring is dark green. Each ring is labelled.
 * You, household and city scale UNEP's 55 kg per person per year estimate;
 * India is total solid waste per day.
 */
const C = 200;
const RINGS = [
  { r: 52, gap: 72, color: "#9CC48F", label: "You", stat: "≈150 g of food a day" },
  { r: 92, gap: 60, color: "#6E9E7C", label: "Your household", stat: "≈220 kg of food a year" },
  { r: 132, gap: 50, color: "#47755C", label: "Your city", stat: "≈55,000 t of food a year" },
  { r: 172, gap: 42, color: "#16382C", label: "India", stat: "≈1.85 lakh t of waste a day" },
];
const DETAIL = [
  "One person: about 150 g of household food waste a day, or 55 kg a year.",
  "A family of four: about 220 kg of food waste a year.",
  "A city of 10 lakh people: about 55,000 tonnes of household food waste a year.",
  "India as a whole: approximately 1.85 lakh tonnes of solid waste every day.",
];

function arc(r: number, gapDeg: number) {
  const a = ((gapDeg / 2) * Math.PI) / 180;
  const x = (C + r * Math.cos(a)).toFixed(2);
  return `M ${x} ${(C - r * Math.sin(a)).toFixed(2)} A ${r} ${r} 0 1 0 ${x} ${(C + r * Math.sin(a)).toFixed(2)}`;
}

export function RippleIllustration() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <figure className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-5 sm:flex-row">
      <svg viewBox="0 0 400 400" className="w-full max-w-[290px] shrink-0" role="img" aria-label="The ECHO logo with four ripples around its leaf, labelled from the centre outwards: you, your household, your city and India.">
        {RINGS.map((ring, i) => (
          <path
            key={ring.label}
            d={arc(ring.r, ring.gap)}
            fill="none"
            stroke={ring.color}
            strokeWidth={active === i ? 17 : 14}
            strokeLinecap="round"
            opacity={active == null || active === i ? 1 : 0.35}
            style={{ transition: "all .3s" }}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
        <Leaf transform={`translate(${C} ${C}) rotate(35) scale(2.7)`} />
        {RINGS.map((ring, i) => {
          const w = 22 + ring.label.length * 8.6;
          return (
            <g key={ring.label} transform={`translate(${C} ${C - ring.r})`} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} style={{ cursor: "default" }}>
              <rect x={-w / 2} y={-14} width={w} height={28} rx={14} fill="#FFFDF8" stroke={ring.color} strokeWidth={1.8} />
              <text y={5.5} textAnchor="middle" fontSize="16" fontFamily="Georgia, serif" fontWeight="700" fill="#20342F">
                {ring.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="w-full">
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-1">
          {RINGS.map((ring, i) => (
            <li
              key={ring.label}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className={cn("flex items-start gap-2 rounded-xl px-2 py-1.5 text-sm transition", active === i && "bg-sage-soft")}
              title={DETAIL[i]}
            >
              <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: ring.color }} aria-hidden />
              <span>
                <strong className="text-ink">{ring.label}</strong>
                <span className="block text-ink-soft">{ring.stat}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[0.7rem] leading-snug text-ink-mute">You, household and city are illustrative, scaled from UNEP&apos;s estimate of 55 kg of household food waste per person per year. India&apos;s figure is total solid waste.</p>
      </figcaption>
    </figure>
  );
}
