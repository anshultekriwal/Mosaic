"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarCheck, Check, CirclePlus, Info, PenLine, Recycle, Scissors, ShoppingBag, Trash2, Undo2, UtensilsCrossed, Shirt, Sparkles } from "lucide-react";
import { actions } from "@/lib/state/store";
import { useEchoData } from "@/lib/useEchoData";
import { Button, Card, Counter, Delta, Disclosure, EmptyState, LinkButton, LoadingPage, PageHeader, Segmented, ScoreRing } from "@/components/ui";
import { PLASTIC_ITEM_META, PlasticItemIcon } from "@/components/assess/Visuals";
import { addWeeks, weekLabel, type WeekKey } from "@/lib/periods";
import { checkinPrefill, eventTotals } from "@/lib/history";
import { PLASTIC_ITEMS, REUSABLE_KINDS, type Freq5, type PlasticItem, type ReuseFreq } from "@/lib/scoring/types";
import { cn } from "@/lib/cn";
import type { EventKind, Habits, LogEvent, WeeklyQuantities } from "@/lib/state/types";

export function LogPage() {
  const { ready, state, d } = useEchoData();
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") === "checkin" ? "checkin" : "quick";

  if (!ready) return <LoadingPage />;
  if (!state || !d?.baseline) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState icon={<PenLine className="h-5 w-5" />} title="Start with your assessment" action={<LinkButton href={state?.profile ? "/assess" : "/start"}>Take the assessment</LinkButton>}>
          Logging builds on your first ECHO Score, so ECHO knows your starting point.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      <PageHeader eyebrow="Log" title={tab === "quick" ? "Quick log" : "Weekly check-in"}>
        {tab === "quick" ? "Tap as things happen. It takes a second, and it makes your weekly check-in faster." : "Confirm this week's numbers. About 90 seconds."}
      </PageHeader>
      <div role="tablist" aria-label="Log type" className="mb-8 inline-flex rounded-full bg-sand p-1">
        {(
          [
            ["quick", "Quick log", PenLine],
            ["checkin", "Weekly check-in", CalendarCheck],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => router.replace(id === "quick" ? "/log" : "/log?tab=checkin", { scroll: false })}
            className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition", tab === id ? "bg-paper text-forest shadow-soft" : "text-ink-soft")}
          >
            <Icon className="h-4 w-4" aria-hidden /> {label}
            {id === "checkin" && !d.checkedInThisWeek && <span className="h-2 w-2 rounded-full bg-terracotta" aria-label="(due)" />}
          </button>
        ))}
      </div>
      {tab === "quick" ? <QuickLog events={state.events} week={d.week} /> : <WeeklyCheckin />}
    </div>
  );
}

/* ------------------------------ Quick log ------------------------------ */

function QuickLog({ events, week }: { events: LogEvent[]; week: WeekKey }) {
  const [toast, setToast] = useState<{ id: string; text: string } | null>(null);
  const [plasticOpen, setPlasticOpen] = useState(false);
  const [foodOpen, setFoodOpen] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const log = (kind: EventKind, qty: number, text: string, item?: PlasticItem) => {
    const id = actions.logEvent(kind, qty, item);
    setToast(id ? { id, text } : { id: "", text: "Already logged a moment ago, so that tap wasn't counted twice." });
  };

  const thisWeek = events.filter((e) => e.week === week).sort((a, b) => b.ts.localeCompare(a.ts));
  const t = eventTotals(events, week);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-6">
        <Section title="Food" icon={<UtensilsCrossed className="h-4 w-4" />} tone="bg-terracotta-soft">
          <QuickButton label="I threw away food" icon={<Trash2 />} onClick={() => setFoodOpen((o) => !o)} expanded={foodOpen} />
          <QuickButton label="I ordered takeaway" icon={<ShoppingBag />} onClick={() => log("takeaway", 1, "Takeaway logged.")} />
          {foodOpen && (
            <div className="col-span-full animate-rise rounded-2xl bg-paper p-4 ring-1 ring-line">
              <p className="mb-2 text-sm font-semibold">About how much? (household)</p>
              <div className="flex flex-wrap gap-2">
                {[
                  [50, "A few spoons · 50 g"],
                  [150, "A katori · 150 g"],
                  [400, "A plate · 400 g"],
                  [800, "A pot · 800 g"],
                ].map(([g, l]) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      log("food_binned", Number(g), `${g} g of food waste logged.`);
                      setFoodOpen(false);
                    }}
                    className="rounded-full bg-terracotta-soft px-3.5 py-2 text-sm font-semibold hover:ring-1 hover:ring-terracotta"
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Section>

        <Section title="Plastic" icon={<Recycle className="h-4 w-4" />} tone="bg-sky-soft">
          <QuickButton label="I used something single-use" icon={<CirclePlus />} onClick={() => setPlasticOpen((o) => !o)} expanded={plasticOpen} />
          <QuickButton label="I avoided a disposable" icon={<Sparkles />} onClick={() => log("plastic_avoided", 1, "Nice. Avoided disposable logged.")} positive />
          {plasticOpen && (
            <div className="col-span-full grid animate-rise grid-cols-2 gap-2 rounded-2xl bg-paper p-3 ring-1 ring-line sm:grid-cols-3">
              {PLASTIC_ITEMS.map((k) => (
                <button key={k} type="button" onClick={() => log("plastic_used", 1, `${PLASTIC_ITEM_META[k].label}: +1 logged.`, k)} className="flex items-center gap-2 rounded-xl p-2.5 text-left text-sm font-semibold hover:bg-sky-soft">
                  <PlasticItemIcon item={k} /> {PLASTIC_ITEM_META[k].label}
                </button>
              ))}
            </div>
          )}
        </Section>

        <Section title="Clothing" icon={<Shirt className="h-4 w-4" />} tone="bg-lavender-soft">
          <QuickButton label="I bought new clothing" icon={<ShoppingBag />} onClick={() => log("clothing_new", 1, "New garment logged.")} />
          <QuickButton label="I got something second-hand" icon={<Recycle />} onClick={() => log("clothing_secondhand", 1, "Second-hand garment logged.")} positive />
          <QuickButton label="I repaired clothing" icon={<Scissors />} onClick={() => log("clothing_repaired", 1, "Repair logged. Rewear hero.")} positive />
        </Section>

        <p className="flex gap-2 rounded-xl bg-sand/70 p-3 text-sm text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Quick logs fill in your weekly check-in for you. Only the confirmed check-in changes your score, so nothing is ever counted twice.
        </p>
      </div>

      <aside aria-labelledby="week-log-h">
        <Card className="p-5">
          <h2 id="week-log-h" className="font-display text-xl font-semibold">
            This week so far
          </h2>
          <p className="text-sm text-ink-mute">{weekLabel(week)}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <Stat label="Food thrown" value={`${t.foodBinnedG} g`} />
            <Stat label="Takeaway" value={t.takeaway} />
            <Stat label="Single-use items" value={Object.values(t.plastic).reduce((a, b) => a + b, 0)} />
            <Stat label="Disposables avoided" value={t.plasticAvoided} />
            <Stat label="New garments" value={t.clothesNew} />
            <Stat label="Repairs" value={t.repairs} />
          </dl>
          {thisWeek.length > 0 ? (
            <ul className="mt-5 max-h-80 divide-y divide-line overflow-auto">
              {thisWeek.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    {describe(e)}
                    <span className="block text-xs text-ink-mute">{new Date(e.ts).toLocaleString("en-IN", { weekday: "short", hour: "numeric", minute: "2-digit" })}</span>
                  </span>
                  <button type="button" onClick={() => actions.removeEvent(e.id)} className="rounded-full p-1.5 text-ink-mute hover:bg-sand hover:text-ink" aria-label={`Remove: ${describe(e)}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-ink-mute">Nothing logged yet this week.</p>
          )}
          <LinkButton href="/log?tab=checkin" variant="secondary" className="mt-5 w-full">
            Go to weekly check-in
          </LinkButton>
        </Card>
      </aside>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
        {toast && (
          <div className="pointer-events-auto flex animate-rise items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm text-ivory shadow-lift">
            <Check className="h-4 w-4 text-sage" aria-hidden />
            {toast.text}
            {toast.id && (
              <button
                type="button"
                onClick={() => {
                  actions.removeEvent(toast.id);
                  setToast(null);
                }}
                className="inline-flex items-center gap-1 font-semibold text-sage underline"
              >
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function describe(e: LogEvent) {
  switch (e.kind) {
    case "food_binned":
      return `Threw away ${e.qty} g of food`;
    case "takeaway":
      return "Ordered takeaway";
    case "plastic_used":
      return `Used: ${e.item ? PLASTIC_ITEM_META[e.item].label.toLowerCase() : "single-use item"}`;
    case "plastic_avoided":
      return "Avoided a disposable";
    case "clothing_new":
      return "Bought a new garment";
    case "clothing_secondhand":
      return "Got a second-hand garment";
    case "clothing_repaired":
      return "Repaired clothing";
  }
}

function Section({ title, icon, tone, children }: { title: string; icon: React.ReactNode; tone: string; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-3 flex items-center gap-2 font-semibold">
        <span className={cn("grid h-7 w-7 place-items-center rounded-lg", tone)}>{icon}</span> {title}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function QuickButton({ label, icon, onClick, expanded, positive }: { label: string; icon: React.ReactNode; onClick: () => void; expanded?: boolean; positive?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      className={cn(
        "flex items-center gap-3 rounded-2xl bg-paper p-4 text-left font-semibold ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-soft active:scale-[0.98] [&_svg]:h-5 [&_svg]:w-5",
        expanded && "ring-2 ring-forest",
      )}
    >
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", positive ? "bg-sage-soft text-[#2B5A3C]" : "bg-sand text-forest")}>{icon}</span>
      {label}
    </button>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-sand/60 p-2.5">
      <dt className="text-xs text-ink-mute">{label}</dt>
      <dd className="font-display text-xl font-semibold tabular">{value}</dd>
    </div>
  );
}

/* ---------------------------- Weekly check-in ---------------------------- */

const FREQ: { value: Freq5; label: string }[] = [
  { value: "always", label: "Always" },
  { value: "often", label: "Often" },
  { value: "sometimes", label: "Sometimes" },
  { value: "rarely", label: "Rarely" },
  { value: "never", label: "Never" },
];

function WeeklyCheckin() {
  const { d } = useEchoData();
  const [which, setWhich] = useState<0 | -1>(0);
  const week = addWeeks(d!.week, which);
  return <CheckinForm key={week} week={week} which={which} setWhich={setWhich} />;
}

function CheckinForm({ week, which, setWhich }: { week: WeekKey; which: 0 | -1; setWhich: (w: 0 | -1) => void }) {
  const { state, d } = useEchoData();
  const prefill = useMemo(() => checkinPrefill(state!, week), [state, week]);
  const [weekly, setWeekly] = useState<WeeklyQuantities>(prefill.weekly);
  const [habits, setHabits] = useState<Habits>(prefill.habits);
  const [done, setDone] = useState<null | { before: number | null }>(null);
  const prev = prefill.previous;
  const t = prefill.totals;
  const hh = state!.profile?.householdSize ?? 1;

  if (done) {
    const rec = d!.series.find((r) => r.week === week);
    const after = rec?.result.overall ?? null;
    return (
      <Card className="mx-auto max-w-xl animate-rise p-8 text-center">
        <p className="font-semibold text-forest">Check-in saved for {weekLabel(week)}</p>
        <div className="mt-5 flex justify-center">
          <ScoreRing score={after} size={170} label="ECHO Score" sublabel="ECHO Score" />
        </div>
        {done.before != null && after != null && (
          <p className="mt-4">
            <Delta value={after - done.before} /> <span className="text-sm text-ink-soft">compared with your previous score</span>
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LinkButton href="/impact">Back to My Impact</LinkButton>
          <LinkButton href="/insights" variant="secondary">
            See insights
          </LinkButton>
        </div>
      </Card>
    );
  }

  const setP = (k: PlasticItem, v: number | null) => setWeekly((w) => ({ ...w, plastic: { ...w.plastic, [k]: v } }));
  const lastWeekDone = state!.records.some((r) => r.week === addWeeks(d!.week, -1) && r.source === "checkin");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone({ before: d!.latest?.result.overall ?? null });
        actions.submitCheckin(week, weekly, habits);
      }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<"0" | "-1">
          label="Week"
          value={String(which) as "0" | "-1"}
          onChange={(v) => setWhich(Number(v) as 0 | -1)}
          options={[
            { value: "0", label: `This week · ${weekLabel(d!.week, { short: true })}` },
            { value: "-1", label: `Last week${lastWeekDone ? " ✓" : ""}` },
          ]}
        />
        {prefill.editing ? (
          <p className="text-sm text-ink-soft">You already checked in for this week. Saving replaces it; nothing is added twice.</p>
        ) : (
          <p className="text-sm text-ink-soft">{t.count ? `Prefilled with ${t.count} quick log(s) from this week.` : "Prefilled with your previous week. Adjust what changed."}</p>
        )}
      </div>

      <Card className="p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <UtensilsCrossed className="h-5 w-5 text-[#9A4A28]" aria-hidden /> Food
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <Row label="Food thrown away by your household this week" hint={`${prev?.foodWasteHouseholdG != null ? `Previously ${prev.foodWasteHouseholdG} g. ` : ""}${t.foodBinnedG ? `Logged: ${t.foodBinnedG} g.` : ""}`}>
            <div className="flex items-center gap-3">
              <input type="range" min={0} max={3000} step={50} value={weekly.foodWasteHouseholdG ?? 0} aria-label="Household food waste in grams" onChange={(e) => setWeekly((w) => ({ ...w, foodWasteHouseholdG: Number(e.target.value) }))} className="flex-1" />
              <span className="w-24 text-right font-display text-xl font-semibold tabular">{weekly.foodWasteHouseholdG == null ? "–" : `${weekly.foodWasteHouseholdG} g`}</span>
            </div>
            {weekly.foodWasteHouseholdG != null && <p className="mt-1 text-xs text-ink-mute">≈ {Math.round(weekly.foodWasteHouseholdG / hh)} g per person</p>}
          </Row>
          <Row label="Times edible food was thrown away" hint={prev?.avoidableCount != null ? `Previously ${prev.avoidableCount}` : undefined}>
            <Counter size="sm" label="Times edible food was thrown away" value={weekly.avoidableCount} onChange={(v) => setWeekly((w) => ({ ...w, avoidableCount: v }))} max={21} />
          </Row>
        </div>
      </Card>

      <Card className="p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <Recycle className="h-5 w-5 text-[#0F5A8E]" aria-hidden /> Single-use plastic this week
        </h2>
        <ul className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
          {PLASTIC_ITEMS.map((k) => (
            <li key={k} className="flex items-center gap-3">
              <PlasticItemIcon item={k} className="h-7 w-7" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{PLASTIC_ITEM_META[k].label}</p>
                <p className="text-xs text-ink-mute">
                  {prev?.plastic[k] != null ? `Before: ${prev.plastic[k]}` : ""}
                  {t.plastic[k] ? ` · Logged: ${t.plastic[k]}` : ""}
                </p>
              </div>
              <Counter size="sm" label={PLASTIC_ITEM_META[k].label} value={weekly.plastic[k]} onChange={(v) => setP(k, v)} max={60} />
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <Shirt className="h-5 w-5 text-[#7E4482]" aria-hidden /> Clothing this week
        </h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          <Row label="New garments bought" hint={t.clothesNew ? `Logged: ${t.clothesNew}` : undefined}>
            <Counter size="sm" label="New garments bought this week" value={weekly.clothesNew} onChange={(v) => setWeekly((w) => ({ ...w, clothesNew: v }))} max={30} />
          </Row>
          <Row label="Second-hand or swapped" hint={t.clothesSecondhand ? `Logged: ${t.clothesSecondhand}` : undefined}>
            <Counter size="sm" label="Second-hand garments this week" value={weekly.clothesSecondhand} onChange={(v) => setWeekly((w) => ({ ...w, clothesSecondhand: v }))} max={30} />
          </Row>
          <Row label="Repairs" hint={t.repairs ? `Logged: ${t.repairs}` : undefined}>
            <Counter size="sm" label="Repairs this week" value={weekly.repairs} onChange={(v) => setWeekly((w) => ({ ...w, repairs: v }))} max={30} />
          </Row>
        </div>
        <p className="mt-3 text-xs text-ink-mute">Your clothing score uses a rolling 90-day total, so one purchase week doesn&apos;t swing it wildly.</p>
      </Card>

      <Card className="p-5 md:p-6">
        <Disclosure summary={<span>Habits <span className="font-normal text-ink-mute">· carried over from last time, change only if they did</span></span>}>
          <div className="grid gap-5 md:grid-cols-2">
            <Row label="Leftovers usually…">
              <Segmented
                size="sm"
                label="Leftovers"
                value={habits.leftovers}
                onChange={(v) => setHabits((h) => ({ ...h, leftovers: v }))}
                options={[
                  { value: "eaten", label: "Eaten later" },
                  { value: "shared", label: "Shared" },
                  { value: "composted", label: "Composted" },
                  { value: "mixed", label: "Some thrown" },
                  { value: "binned", label: "Thrown" },
                ]}
              />
            </Row>
            <Row label="Planned meals / used things up">
              <Segmented size="sm" label="Planning" value={habits.planning} onChange={(v) => setHabits((h) => ({ ...h, planning: v }))} options={FREQ} />
            </Row>
            <Row label="Plastic waste went…">
              <Segmented
                size="sm"
                label="Disposal"
                value={habits.disposal}
                onChange={(v) => setHabits((h) => ({ ...h, disposal: v }))}
                options={[
                  { value: "handover", label: "To a recycler" },
                  { value: "segregate", label: "Separated" },
                  { value: "reuse_then_bin", label: "Reused, then binned" },
                  { value: "general", label: "General waste" },
                  { value: "unsure", label: "Not sure" },
                ]}
              />
            </Row>
            <Row label="Repaired or rewore instead of buying">
              <Segmented size="sm" label="Repair" value={habits.repair} onChange={(v) => setHabits((h) => ({ ...h, repair: v }))} options={FREQ} />
            </Row>
            <Row label="Clothes you stopped wearing">
              <Segmented
                size="sm"
                label="End of use"
                value={habits.endOfUse}
                onChange={(v) => setHabits((h) => ({ ...h, endOfUse: v }))}
                options={[
                  { value: "donate", label: "Passed on" },
                  { value: "upcycle", label: "Upcycled" },
                  { value: "store", label: "Stored" },
                  { value: "bin", label: "Thrown" },
                  { value: "na", label: "None yet" },
                ]}
              />
            </Row>
            {REUSABLE_KINDS.map((k) => (
              <Row key={k} label={`Used own ${k === "bag" ? "cloth bag" : k === "container" ? "container" : k}`}>
                <Segmented<ReuseFreq> size="sm" label={`Reusable ${k}`} value={habits.reusables[k]} onChange={(v) => setHabits((h) => ({ ...h, reusables: { ...h.reusables, [k]: v } }))} options={[...FREQ, { value: "na", label: "N/A" }]} />
              </Row>
            ))}
          </div>
        </Disclosure>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/methodology#weekly" className="text-sm text-ink-soft underline">
          How weekly check-ins are scored
        </Link>
        <Button type="submit" size="lg">
          <Check className="h-4 w-4" /> {prefill.editing ? "Update this week" : "Confirm this week"}
        </Button>
      </div>
    </form>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      {hint && <p className="mb-1.5 text-xs text-ink-mute">{hint}</p>}
      <div className={cn(!hint && "mt-1.5")}>{children}</div>
    </div>
  );
}
