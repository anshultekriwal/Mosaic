"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const RINGS = [
  { r: 70, label: "You", text: "One meal, one bottle, one purchase.", color: "#244B3B" },
  { r: 130, label: "Your household", text: "Shared meals, shared bins, shared habits.", color: "#DB8B67" },
  { r: 190, label: "Your city", text: "Millions of households, one waste system.", color: "#8EB7C2" },
  { r: 250, label: "India", text: "Everyday choices that add up to national totals.", color: "#D6B6D9" },
];

/** Interactive ripple: each ring is a scale at which individual choices add up. */
export function RippleIllustration() {
  const [active, setActive] = useState(0);
  const dots = Array.from({ length: 64 }, (_, i) => {
    const ring = 1 + (i % 3);
    const a = (i * 137.5 * Math.PI) / 180;
    const rr = RINGS[ring].r - 22 + ((i * 13) % 30);
    return { x: +(280 + Math.cos(a) * rr).toFixed(2), y: +(280 + Math.sin(a) * rr).toFixed(2), ring, i };
  });
  return (
    <figure className="relative mx-auto w-full max-w-[560px]">
      <svg viewBox="0 0 560 560" className="w-full" aria-hidden>
        <defs>
          <radialGradient id="rip-bg">
            <stop offset="0" stopColor="#B9D9AF" stopOpacity="0.45" />
            <stop offset="1" stopColor="#B9D9AF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="280" cy="280" r="270" fill="url(#rip-bg)" />
        {RINGS.map((ring, i) => (
          <circle
            key={ring.label}
            cx="280"
            cy="280"
            r={ring.r}
            fill="none"
            stroke={ring.color}
            strokeWidth={active === i ? 3 : 1.5}
            strokeDasharray={i === 0 ? undefined : "2 6"}
            strokeLinecap="round"
            opacity={active >= i ? 0.9 : 0.35}
            style={{ transition: "all .5s" }}
          />
        ))}
        {dots.map((d) => (
          <circle key={d.i} cx={d.x} cy={d.y} r={active >= d.ring ? 4 : 2.5} fill={RINGS[d.ring].color} opacity={active >= d.ring ? 0.9 : 0.3} style={{ transition: "all .5s" }} />
        ))}
        <circle cx="280" cy="280" r="70" fill="#244B3B" opacity="0.08" className="motion-safe:animate-ripple" style={{ transformOrigin: "280px 280px" }} />
        <circle cx="280" cy="280" r="22" fill="#244B3B" />
        <path d="M280 266c4.6 3.2 6.1 8.8 0 16.2-6.1-7.4-4.6-13 0-16.2Z" fill="#B9D9AF" transform="rotate(35 280 280)" />
      </svg>
      <figcaption className="mt-2">
        <div role="tablist" aria-label="Scale of impact" className="flex flex-wrap justify-center gap-2">
          {RINGS.map((r, i) => (
            <button
              key={r.label}
              role="tab"
              type="button"
              aria-selected={active === i}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              className={cn("rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition", active === i ? "bg-forest text-ivory ring-forest" : "bg-paper text-ink-soft ring-line")}
            >
              {r.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-ink-soft" aria-live="polite">
          {RINGS[active].text}
        </p>
      </figcaption>
    </figure>
  );
}
