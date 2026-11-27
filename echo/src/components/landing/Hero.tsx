"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ClothingScene, FoodScene, PlasticScene } from "./HeroScenes";
import { LinkButton } from "@/components/ui";
import { cn } from "@/lib/cn";

const SLIDES = [
  { id: "food", label: "Food", message: "The food we save matters as much as the food we eat.", Scene: FoodScene, accent: "text-terracotta" },
  { id: "plastic", label: "Plastic", message: "Used for minutes. Here for much longer.", Scene: PlasticScene, accent: "text-sky" },
  { id: "clothing", label: "Clothing", message: "Wear the change, not just the trend.", Scene: ClothingScene, accent: "text-lavender" },
];

const INTERVAL = 7000;

export function Hero() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setPlaying(false));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  const go = useCallback((d: number) => setIndex((i) => (i + d + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (!playing || hovered) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, playing, hovered, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Food, plastic and clothing"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-moss text-ivory"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      {SLIDES.map(({ id, Scene, label }, i) => (
        <div
          key={id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${SLIDES.length}: ${label}`}
          aria-hidden={i !== index}
          className={cn("absolute inset-0 -z-10 transition-opacity duration-[1400ms] ease-in-out", i === index ? "opacity-100" : "opacity-0")}
        >
          <div key={i === index ? `on-${index}` : "off"} className={cn("h-full w-full", i === index && "animate-kenburns")}>
            <Scene />
          </div>
        </div>
      ))}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-moss/90 via-moss/20 to-moss/30" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-moss/85 via-moss/35 to-transparent md:via-moss/20" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-32 md:px-6 md:pb-20">
        <div className="max-w-3xl">
          <div className="mb-6 h-24 sm:h-16 md:h-14" aria-live={playing ? "off" : "polite"}>
            {SLIDES.map((s, i) => (
              <p
                key={s.id}
                aria-hidden={i !== index}
                className={cn(
                  "absolute max-w-xl font-display text-lg italic transition-all duration-700 md:text-xl",
                  i === index ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                )}
              >
                <span className={cn("mr-2 not-italic font-sans text-xs font-semibold uppercase tracking-[0.2em]", s.accent)}>{s.label}</span>
                “{s.message}”
              </p>
            ))}
          </div>
          <h1 className="font-display text-5xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            Small choices.
            <br />
            <span className="italic text-sage">A bigger ECHO.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/85 md:text-xl">
            Discover the impact of what you eat, use, and wear. Track your habits, understand your footprint, and find your own path towards more sustainable living.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <LinkButton href="/start" variant="light" size="lg">
              Discover My ECHO Score
            </LinkButton>
            <LinkButton href="#india" variant="outline-light" size="lg">
              Explore India&apos;s Impact
            </LinkButton>
          </div>
        </div>

        <div className="mt-12 flex items-center gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-ivory/40 transition hover:bg-ivory/10">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose a slide">
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={s.label}
                onClick={() => setIndex(i)}
                className="group flex items-center gap-2 rounded-full px-1 py-2"
              >
                <span className={cn("relative h-1 overflow-hidden rounded-full bg-ivory/30 transition-all", i === index ? "w-16" : "w-6 group-hover:w-9")}>
                  {i === index && (
                    <span
                      key={`${index}-${playing && !hovered}`}
                      className="absolute inset-y-0 left-0 rounded-full bg-ivory"
                      style={{ width: playing && !hovered ? undefined : "100%", animation: playing && !hovered ? `grow ${INTERVAL}ms linear forwards` : undefined }}
                    />
                  )}
                </span>
                <span className={cn("hidden text-xs font-semibold sm:inline", i === index ? "text-ivory" : "text-ivory/60")}>{s.label}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-ivory/40 transition hover:bg-ivory/10">
            <ChevronRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            aria-pressed={!playing}
            className="ml-1 grid h-10 w-10 place-items-center rounded-full ring-1 ring-ivory/40 transition hover:bg-ivory/10"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <style>{`@keyframes grow{from{width:0}to{width:100%}}`}</style>
    </section>
  );
}
