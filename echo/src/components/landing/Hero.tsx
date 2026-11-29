"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ClothingScene, FoodScene, PlasticScene } from "./HeroScenes";
import { PhotoOr } from "@/components/Photo";
import { LinkButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { PhotoKey } from "@/lib/content/photos";

const SLIDES: { id: string; label: string; photo: PhotoKey; Scene: () => React.ReactNode }[] = [
  { id: "food", label: "Food", photo: "hero-food", Scene: FoodScene },
  { id: "plastic", label: "Plastic", photo: "hero-plastic", Scene: PlasticScene },
  { id: "clothing", label: "Textiles", photo: "hero-textiles", Scene: ClothingScene },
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
    <section className="organic-bg">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 md:px-6 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-20">
        <div>
          <h1 className="font-display text-[clamp(1.75rem,5.6vw,4.1rem)] font-semibold uppercase leading-[1.02] tracking-[0.01em] lg:text-[clamp(2.6rem,4vw,4.1rem)]">
            <span className="block whitespace-nowrap text-[#111A17]">Track your choices</span>{" "}
            <span className="block whitespace-nowrap text-forest">Rethink your impact</span>
          </h1>
          <p className="mt-7 max-w-xl leading-relaxed text-ink-soft">
            Discover the impact of what you eat, use, and wear. Track your habits, understand your footprint, and find your own path towards more sustainable living.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <LinkButton href="/start" size="lg">
              Discover My ECHO Score
            </LinkButton>
            <LinkButton href="#india" variant="secondary" size="lg">
              Explore India&apos;s Impact
            </LinkButton>
          </div>
        </div>

        <div
          aria-roledescription="carousel"
          aria-label="Food, plastic and textiles"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-moss shadow-lift ring-1 ring-line">
            {SLIDES.map(({ id, Scene, label, photo }, i) => (
              <div
                key={id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${SLIDES.length}: ${label}`}
                aria-hidden={i !== index}
                className={cn("absolute inset-0 transition-opacity duration-[1400ms] ease-in-out", i === index ? "opacity-100" : "opacity-0")}
              >
                <div key={i === index ? `on-${index}` : "off"} className={cn("h-full w-full", i === index && "animate-kenburns")}>
                  <PhotoOr k={photo} fallback={<Scene />} priority={i === 0} />
                </div>
              </div>
            ))}
            <span className="absolute left-4 top-4 rounded-full bg-ivory/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-moss">{SLIDES[index].label}</span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="grid h-10 w-10 place-items-center rounded-full bg-paper ring-1 ring-line transition hover:bg-sage-soft">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose a slide">
              {SLIDES.map((s, i) => (
                <button key={s.id} type="button" role="tab" aria-selected={i === index} aria-label={s.label} onClick={() => setIndex(i)} className="group flex items-center gap-2 rounded-full px-1 py-2">
                  <span className={cn("relative h-1 overflow-hidden rounded-full bg-line transition-all", i === index ? "w-16" : "w-6 group-hover:w-9")}>
                    {i === index && (
                      <span
                        key={`${index}-${playing && !hovered}`}
                        className="absolute inset-y-0 left-0 rounded-full bg-forest"
                        style={{ width: playing && !hovered ? undefined : "100%", animation: playing && !hovered ? `grow ${INTERVAL}ms linear forwards` : undefined }}
                      />
                    )}
                  </span>
                  <span className={cn("hidden text-xs font-semibold sm:inline", i === index ? "text-ink" : "text-ink-mute")}>{s.label}</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(1)} aria-label="Next slide" className="grid h-10 w-10 place-items-center rounded-full bg-paper ring-1 ring-line transition hover:bg-sage-soft">
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              aria-pressed={!playing}
              className="ml-auto grid h-10 w-10 place-items-center rounded-full bg-paper ring-1 ring-line transition hover:bg-sage-soft"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
      <style>{`@keyframes grow{from{width:0}to{width:100%}}`}</style>
    </section>
  );
}
