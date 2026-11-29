"use client";

import { useState } from "react";
import { BookOpen, Check, MapPin, Search, Sparkles } from "lucide-react";
import { RequireScore, RecommendationCard } from "@/components/echo";
import { Card, Eyebrow, PageHeader, Pill, Segmented } from "@/components/ui";
import { LEARN_CARDS } from "@/lib/content/learn";
import { GUIDES } from "@/lib/content/resources";
import { CATEGORY_META } from "@/lib/categories";
import { POINT_RULES } from "@/lib/rewards";
import { actions } from "@/lib/state/store";
import { cn } from "@/lib/cn";

type Cat = "all" | "food" | "plastic" | "clothing";

export default function ActionsPage() {
  const [cat, setCat] = useState<Cat>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  return (
    <RequireScore>
      {({ recs, state }) => {
        const filtered = recs.filter((r) => cat === "all" || r.category === cat);
        const query = q.trim().toLowerCase();
        const items = [
          ...LEARN_CARDS.map((l) => ({ kind: "learn" as const, id: l.id, category: l.category, title: l.title, text: l.body, source: l.source, steps: [] as string[], cost: null as string | null })),
          ...GUIDES.map((g) => ({ kind: "guide" as const, id: g.id, category: g.category, title: g.title, text: g.summary, source: undefined, steps: g.steps, cost: g.cost })),
        ].filter((x) => (cat === "all" || x.category === cat || x.category === "general") && (!query || `${x.title} ${x.text} ${x.steps.join(" ")}`.toLowerCase().includes(query)));
        const barriers = state.assessment?.answers.barriers ?? [];
        return (
          <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
            <PageHeader eyebrow="My ECHO Score · Take Action" title="Your personalised suggestions">
              Small changes can make a difference. Explore practical suggestions based on your habits, prioritising actions that are impactful, easy to follow and don&apos;t require additional spending. Start making more conscious choices TODAY.
              {barriers.includes("cost") && <span className="mt-2 block text-sm text-ink-mute">Free options are ranked higher because you said cost is a barrier.</span>}
            </PageHeader>

            <div className="mb-6">
              <Segmented<Cat>
                label="Filter by category"
                value={cat}
                onChange={setCat}
                options={[
                  { value: "all", label: "All" },
                  { value: "food", label: "Food" },
                  { value: "plastic", label: "Plastic" },
                  { value: "clothing", label: "Clothing" },
                ]}
              />
            </div>

            {filtered.length ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((r, i) => (
                  <RecommendationCard key={r.id} rec={r} featured={i === 0 && cat === "all"} />
                ))}
              </div>
            ) : (
              <Card className="p-6 text-ink-soft">No suggestions here: your reported habits in this category are already strong.</Card>
            )}

            <section aria-labelledby="lib-h" className="mt-16">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Eyebrow>Resource library</Eyebrow>
                  <h2 id="lib-h" className="mt-1 font-display text-3xl font-semibold">
                    Learn and try
                  </h2>
                  <p className="mt-1 text-ink-soft">Opening an explainer for the first time earns {POINT_RULES.learn} Ripple Points, once per explainer.</p>
                </div>
                <label className="relative w-full max-w-sm">
                  <span className="sr-only">Search the library</span>
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" aria-hidden />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: compost, bottle, tailor…" className="input w-full pl-10" type="search" />
                </label>
              </div>
              <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((x) => {
                  const isOpen = open === x.id;
                  const learned = state.learned.includes(x.id);
                  const m = x.category !== "general" ? CATEGORY_META[x.category] : null;
                  return (
                    <li key={x.id} id={x.kind === "learn" ? `learn-${x.id}` : undefined} className="scroll-mt-24">
                      <Card className={cn("h-full p-5", isOpen && "ring-2 ring-forest/30")}>
                        <div className="flex flex-wrap items-center gap-2">
                          <Pill className={m ? cn(m.soft, m.text) : undefined}>{m ? m.label : "General"}</Pill>
                          <Pill>{x.kind === "learn" ? "Explainer" : "How-to"}</Pill>
                          {x.cost && <Pill className="bg-sage-soft text-[#2B5A3C]">{x.cost}</Pill>}
                          {x.kind === "learn" && learned && (
                            <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#2B5A3C]">
                              <Check className="h-3.5 w-3.5" /> Read
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-lg font-semibold">{x.title}</h3>
                        {isOpen || x.kind === "guide" ? <p className="mt-1 text-sm text-ink-soft">{x.text}</p> : null}
                        {isOpen && x.steps.length > 0 && (
                          <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
                            {x.steps.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ol>
                        )}
                        {isOpen && x.source && (
                          <p className="mt-3 text-xs text-ink-mute">
                            Source:{" "}
                            {x.source.url ? (
                              <a href={x.source.url} target="_blank" rel="noopener noreferrer" className="underline">
                                {x.source.label}
                              </a>
                            ) : (
                              x.source.label
                            )}
                          </p>
                        )}
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => {
                            setOpen(isOpen ? null : x.id);
                            if (!isOpen && x.kind === "learn") actions.markLearned(x.id);
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest"
                        >
                          <BookOpen className="h-4 w-4" aria-hidden />
                          {isOpen ? "Close" : x.kind === "learn" ? (learned ? "Read again" : `Read (+${POINT_RULES.learn} points)`) : "See steps"}
                        </button>
                      </Card>
                    </li>
                  );
                })}
              </ul>
              {items.length === 0 && <p className="mt-6 text-ink-soft">Nothing matches “{q}”.</p>}
            </section>

            <section aria-labelledby="local-h" className="mt-16">
              <Card className="flex flex-col gap-4 p-6 md:flex-row md:items-start">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-soft">
                  <MapPin className="h-6 w-6 text-[#0F5A8E]" aria-hidden />
                </span>
                <div>
                  <h2 id="local-h" className="font-display text-2xl font-semibold">
                    Local services{state.profile?.city ? ` in ${state.profile.city}` : ""}
                  </h2>
                  <p className="mt-1 text-ink-soft">
                    ECHO hasn&apos;t verified any recycling centres, collection points or repair services for your city yet, so we don&apos;t list any. We&apos;d rather show nothing than send you to a place that doesn&apos;t exist.
                  </p>
                  <ul className="mt-3 space-y-1 text-sm">
                    <li className="flex gap-2">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden /> Your municipal corporation&apos;s website or helpline lists official collection schedules.
                    </li>
                    <li className="flex gap-2">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden /> Your residents&apos; association or building society often knows the dry-waste collector.
                    </li>
                    <li className="flex gap-2">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden /> Neighbourhood tailors and scrap dealers are often the most accessible repair and recycling options.
                    </li>
                  </ul>
                </div>
              </Card>
            </section>
          </div>
        );
      }}
    </RequireScore>
  );
}
