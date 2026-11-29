"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarCheck, Check, Info, PenLine, Trash2, Undo2 } from "lucide-react";
import { actions } from "@/lib/state/store";
import { useEchoData } from "@/lib/useEchoData";
import { Button, Card, Counter, Delta, EmptyState, LinkButton, LoadingPage, PageHeader, ScoreRing, Segmented } from "@/components/ui";
import { addWeeks, weekLabel, type WeekKey } from "@/lib/periods";
import { checkinPrefill, eventTotals, weeklySeries } from "@/lib/history";
import { PLASTIC_ITEMS, REUSABLE_KINDS, type PlasticItem } from "@/lib/scoring/types";
import { DISPOSAL_LABEL, END_OF_USE_LABEL, FREQ_LABEL, LEFTOVER_LABEL } from "@/lib/scoring/engine";
import { cn } from "@/lib/cn";
import type { EventKind, Habits, LogEvent, WeeklyQuantities } from "@/lib/state/types";

export const PLASTIC_LABEL: Record<PlasticItem, { label: string; hint: string }> = {
  waterBottles: { label: "Water bottles", hint: "Single-use water bottles only" },
  carryBags: { label: "Carry bags", hint: "Plastic bags from shops and vendors" },
  cupsPlates: { label: "Cups and plates", hint: "Disposable cups, plates and bowls" },
  foodPackaging: { label: "Takeaway and food packaging", hint: "Delivery containers, wrappers, packets" },
  beverages: { label: "Packaged drinks", hint: "Juice, soda or milk bottles, cartons, cans" },
  cutlery: { label: "Cutlery and straws", hint: "Disposable spoons, forks, straws" },
};

export function LogPage() {
  const { ready, state, d } = useEchoData();
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") === "checkin" ? "checkin" : "daily";

  if (!ready) return <LoadingPage />;
  if (!state || !d?.baseline) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState icon={<PenLine className="h-5 w-5" />} title="Start with your assessment" action={<LinkButton href={state?.profile ? "/assess" : "/start"}>Take The Assessment</LinkButton>}>
          Logging builds on your first ECHO Score, so ECHO knows your starting point.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <PageHeader eyebrow="My ECHO Score · Log" title={tab === "daily" ? "Daily log" : "Weekly check-in"}>
        {tab === "daily" ? "Track your everyday choices and keep your sustainability journey moving." : "Take out 90 seconds to reflect on your habits and confirm this week's numbers."}
      </PageHeader>
      <div role="tablist" aria-label="Log type" className="mb-8 inline-flex rounded-full bg-sand p-1">
        {(
          [
            ["daily", "Daily log", PenLine],
            ["checkin", "Weekly check-in", CalendarCheck],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => router.replace(id === "daily" ? "/log" : "/log?tab=checkin", { scroll: false })}
            className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition", tab === id ? "bg-sage text-moss shadow-soft" : "text-ink-soft")}
          >
            <Icon className="h-4 w-4" aria-hidden /> {label}
            {id === "checkin" && !d.checkedInThisWeek && <span className="h-2 w-2 rounded-full bg-terracotta" aria-label="(due)" />}
          </button>
        ))}
      </div>
      {tab === "daily" ? <DailyLog events={state.events} week={d.week} /> : <WeeklyCheckin />}
    </div>
  );
}

/* ------------------------------- Form parts ------------------------------- */

function FormSection({ n, title, description, children }: { n: number; title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line px-5 py-6 first:border-t-0 md:px-7">
      <legend className="sr-only">{title}</legend>
      <div className="mb-4 flex items-baseline gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sage text-sm font-semibold text-moss">{n}</span>
        <div>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          {description && <p className="text-sm text-ink-mute">{description}</p>}
        </div>
      </div>
      <div className="space-y-5">{children}</div>
    </fieldset>
  );
}

function Question({ q, hint, children, stacked = false }: { q: string; hint?: string; children: ReactNode; stacked?: boolean }) {
  return (
    <div className={cn("grid gap-2", !stacked && "md:grid-cols-[1fr_auto] md:items-center md:gap-6")}>
      <div>
        <p className="font-semibold text-ink">{q}</p>
        {hint && <p className="text-sm text-ink-mute">{hint}</p>}
      </div>
      <div className={cn(!stacked && "md:justify-self-end")}>{children}</div>
    </div>
  );
}

/* -------------------------------- Daily log -------------------------------- */

const FOOD_OPTIONS = [
  { g: 0, label: "None" },
  { g: 50, label: "A few spoons (50 g)" },
  { g: 150, label: "A katori (150 g)" },
  { g: 400, label: "A plate (400 g)" },
  { g: 800, label: "A pot (800 g)" },
];

interface DailyForm {
  foodG: number;
  takeaway: number;
  plastic: Record<PlasticItem, number>;
  avoided: number;
  clothesNew: number;
  clothesSecondhand: number;
  repairs: number;
}
const emptyDaily = (): DailyForm => ({
  foodG: 0,
  takeaway: 0,
  plastic: Object.fromEntries(PLASTIC_ITEMS.map((k) => [k, 0])) as Record<PlasticItem, number>,
  avoided: 0,
  clothesNew: 0,
  clothesSecondhand: 0,
  repairs: 0,
});

function DailyLog({ events, week }: { events: LogEvent[]; week: WeekKey }) {
  const [f, setF] = useState<DailyForm>(emptyDaily);
  const [toast, setToast] = useState<{ ids: string[]; text: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const entries: [EventKind, number, PlasticItem?][] = [
    ...(f.foodG > 0 ? [["food_binned", f.foodG] as [EventKind, number]] : []),
    ...(f.takeaway > 0 ? [["takeaway", f.takeaway] as [EventKind, number]] : []),
    ...PLASTIC_ITEMS.filter((k) => f.plastic[k] > 0).map((k) => ["plastic_used", f.plastic[k], k] as [EventKind, number, PlasticItem]),
    ...(f.avoided > 0 ? [["plastic_avoided", f.avoided] as [EventKind, number]] : []),
    ...(f.clothesNew > 0 ? [["clothing_new", f.clothesNew] as [EventKind, number]] : []),
    ...(f.clothesSecondhand > 0 ? [["clothing_secondhand", f.clothesSecondhand] as [EventKind, number]] : []),
    ...(f.repairs > 0 ? [["clothing_repaired", f.repairs] as [EventKind, number]] : []),
  ];

  const save = () => {
    const ids = entries.map(([k, q, item]) => actions.logEvent(k, q, item)).filter((x): x is string => Boolean(x));
    setToast(ids.length ? { ids, text: `Saved ${ids.length} entr${ids.length === 1 ? "y" : "ies"} to today's log.` } : { ids: [], text: "Those entries were already saved a moment ago." });
    setF(emptyDaily());
  };

  const thisWeek = events.filter((e) => e.week === week).sort((a, b) => b.ts.localeCompare(a.ts));
  const t = eventTotals(events, week);
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (entries.length) save();
        }}
      >
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sage-soft/60 px-5 py-4 md:px-7">
            <p className="font-semibold">Today&apos;s log · {today}</p>
            <p className="text-sm text-ink-soft">Fill in only what happened. Leave the rest at zero.</p>
          </div>
          <FormSection n={1} title="Food" description="At home, for your whole household">
            <Question stacked q="How much food was thrown away today?" hint="Include plate leftovers and anything that spoiled.">
              <Segmented label="Food thrown away today" value={String(f.foodG)} onChange={(v) => setF({ ...f, foodG: Number(v) })} options={FOOD_OPTIONS.map((o) => ({ value: String(o.g), label: o.label }))} />
            </Question>
            <Question q="How many takeaway or delivery meals did you have?">
              <Counter size="sm" label="Takeaway or delivery meals today" value={f.takeaway} onChange={(v) => setF({ ...f, takeaway: v })} max={10} />
            </Question>
          </FormSection>
          <FormSection n={2} title="Plastic" description="Single-use items you used today. Each item counts once.">
            <div className="divide-y divide-line rounded-xl ring-1 ring-line">
              {PLASTIC_ITEMS.map((k) => (
                <div key={k} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-semibold">{PLASTIC_LABEL[k].label}</p>
                    <p className="text-xs text-ink-mute">{PLASTIC_LABEL[k].hint}</p>
                  </div>
                  <Counter size="sm" label={PLASTIC_LABEL[k].label} value={f.plastic[k]} onChange={(v) => setF({ ...f, plastic: { ...f.plastic, [k]: v } })} max={40} />
                </div>
              ))}
            </div>
            <Question q="How many disposables did you avoid?" hint="Refused a bag, used your own bottle, switched off cutlery.">
              <Counter size="sm" label="Disposables avoided today" value={f.avoided} onChange={(v) => setF({ ...f, avoided: v })} max={20} />
            </Question>
          </FormSection>
          <FormSection n={3} title="Clothing">
            <Question q="New garments bought today">
              <Counter size="sm" label="New garments bought today" value={f.clothesNew} onChange={(v) => setF({ ...f, clothesNew: v })} max={20} />
            </Question>
            <Question q="Second-hand, swapped or hand-me-down items">
              <Counter size="sm" label="Second-hand garments today" value={f.clothesSecondhand} onChange={(v) => setF({ ...f, clothesSecondhand: v })} max={20} />
            </Question>
            <Question q="Clothes repaired or altered">
              <Counter size="sm" label="Repairs today" value={f.repairs} onChange={(v) => setF({ ...f, repairs: v })} max={20} />
            </Question>
          </FormSection>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-ivory px-5 py-4 md:px-7">
            <p className="text-sm text-ink-mute">{entries.length ? `${entries.length} item${entries.length === 1 ? "" : "s"} to save` : "Nothing entered yet"}</p>
            <Button type="submit" disabled={!entries.length}>
              <Check className="h-4 w-4" /> Save Today&apos;s Log
            </Button>
          </div>
        </Card>
      </form>

      <aside className="space-y-5" aria-label="This week">
        <Card className="p-5">
          <h2 className="font-display text-xl font-semibold">This week so far</h2>
          <p className="text-sm text-ink-mute">{weekLabel(week)}</p>
          <dl className="mt-4 divide-y divide-line text-sm">
            {[
              ["Food thrown away", `${t.foodBinnedG} g`],
              ["Takeaway meals", t.takeaway],
              ["Single-use items", Object.values(t.plastic).reduce((a, b) => a + b, 0)],
              ["Disposables avoided", t.plasticAvoided],
              ["New garments", t.clothesNew],
              ["Second-hand garments", t.clothesSecondhand],
              ["Repairs", t.repairs],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between py-2">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="font-semibold tabular">{v}</dd>
              </div>
            ))}
          </dl>
          <LinkButton href="/log?tab=checkin" variant="secondary" size="sm" className="mt-4 w-full">
            Go To Weekly Check-in
          </LinkButton>
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-lg font-semibold">Entries this week</h2>
          {thisWeek.length ? (
            <ul className="mt-2 max-h-72 divide-y divide-line overflow-auto">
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
            <p className="mt-2 text-sm text-ink-mute">Nothing logged yet this week.</p>
          )}
        </Card>
        <p className="flex gap-2 rounded-xl bg-sage-soft p-4 text-sm text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden />
          <span>
            <strong className="text-ink">How this is used:</strong> your daily entries add up into the weekly check-in, where they appear in the &ldquo;From your daily log&rdquo; column. Only the confirmed check-in changes your score, so nothing is counted twice.
          </span>
        </p>
      </aside>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {toast && (
          <div className="pointer-events-auto flex animate-rise items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm text-ivory shadow-lift">
            <Check className="h-4 w-4 text-sage" aria-hidden />
            {toast.text}
            {toast.ids.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  toast.ids.forEach((id) => actions.removeEvent(id));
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
      return `${e.qty} takeaway meal${e.qty === 1 ? "" : "s"}`;
    case "plastic_used":
      return `${e.qty} × ${e.item ? PLASTIC_LABEL[e.item].label.toLowerCase() : "single-use item"}`;
    case "plastic_avoided":
      return `Avoided ${e.qty} disposable${e.qty === 1 ? "" : "s"}`;
    case "clothing_new":
      return `${e.qty} new garment${e.qty === 1 ? "" : "s"}`;
    case "clothing_secondhand":
      return `${e.qty} second-hand garment${e.qty === 1 ? "" : "s"}`;
    case "clothing_repaired":
      return `${e.qty} repair${e.qty === 1 ? "" : "s"}`;
  }
}

/* ----------------------------- Weekly check-in ----------------------------- */

function WeeklyCheckin() {
  const { d } = useEchoData();
  const [which, setWhich] = useState<0 | -1>(0);
  const week = addWeeks(d!.week, which);
  return <CheckinForm key={week} week={week} which={which} setWhich={setWhich} />;
}

const FREQ_OPTS = (Object.keys(FREQ_LABEL) as (keyof typeof FREQ_LABEL)[]).map((k) => ({ value: k, label: FREQ_LABEL[k] }));

function CheckinForm({ week, which, setWhich }: { week: WeekKey; which: 0 | -1; setWhich: (w: 0 | -1) => void }) {
  const { state, d } = useEchoData();
  const prefill = useMemo(() => checkinPrefill(state!, week), [state, week]);
  const [weekly, setWeekly] = useState<WeeklyQuantities>(prefill.weekly);
  const [habits, setHabits] = useState<Habits>(prefill.habits);
  const [done, setDone] = useState<null | { before: number | null }>(null);
  const prev = prefill.previous;
  const t = prefill.totals;
  const hh = state!.profile?.householdSize ?? 1;

  // Where carried-over habits come from.
  const series = weeklySeries(state!.records);
  const habitSource = [...series].reverse().find((r) => r.week !== week || r.source === "baseline");
  const habitFrom = habitSource ? (habitSource.source === "baseline" ? "your first assessment" : `your check-in for ${weekLabel(habitSource.week, { short: true })}`) : "your assessment";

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
          <LinkButton href="/impact">Back To Overview</LinkButton>
          <LinkButton href="/insights" variant="secondary">
            See Insights
          </LinkButton>
        </div>
      </Card>
    );
  }

  const setP = (k: PlasticItem, v: number | null) => setWeekly((w) => ({ ...w, plastic: { ...w.plastic, [k]: v } }));
  const lastWeekDone = state!.records.some((r) => r.week === addWeeks(d!.week, -1) && r.source === "checkin");

  const rows: { label: string; unit: string; prev: number | null | undefined; logged: number | null; input: ReactNode }[] = [
    {
      label: "Food thrown away (household)",
      unit: "grams",
      prev: prev?.foodWasteHouseholdG,
      logged: t.foodBinnedG || null,
      input: (
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={10000}
            step="any"
            inputMode="numeric"
            aria-label="Household food waste this week, grams"
            value={weekly.foodWasteHouseholdG ?? ""}
            onChange={(e) => setWeekly((w) => ({ ...w, foodWasteHouseholdG: e.target.value === "" ? null : Math.max(0, Number(e.target.value)) }))}
            className="input w-28 text-right tabular"
          />
          <span className="text-sm text-ink-mute">g</span>
        </div>
      ),
    },
    {
      label: "Times edible food was thrown away",
      unit: "times",
      prev: prev?.avoidableCount,
      logged: null,
      input: <Counter size="sm" label="Times edible food was thrown away" value={weekly.avoidableCount} onChange={(v) => setWeekly((w) => ({ ...w, avoidableCount: v }))} max={21} />,
    },
  ];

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
        <p className="text-sm text-ink-soft">{prefill.editing ? "You already checked in for this week. Saving replaces it; nothing is added twice." : "Numbers are prefilled. Adjust anything that's different."}</p>
      </div>

      <div className="flex gap-2 rounded-xl bg-sage-soft p-4 text-sm text-ink-soft">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden />
        <p>
          <strong className="text-ink">Where these numbers come from.</strong> &ldquo;Last week&rdquo; is what you confirmed in your previous check-in. &ldquo;From your daily log&rdquo; adds up what you entered day by day this week ({t.count} entr{t.count === 1 ? "y" : "ies"}). Where you logged something, &ldquo;This week&rdquo; starts from your log; otherwise it starts from last week. Your answer in &ldquo;This week&rdquo; is what gets scored.
        </p>
      </div>

      <Card className="overflow-hidden">
        <CheckinTable title="1 · Food" note={`Household of ${hh}. Your score divides food waste by household size.`} rows={rows} />
        <CheckinTable
          title="2 · Single-use plastic"
          note="Items you used this week. Each item counts in one row only."
          rows={PLASTIC_ITEMS.map((k) => ({
            label: PLASTIC_LABEL[k].label,
            unit: "items",
            prev: prev?.plastic[k],
            logged: t.plastic[k] || null,
            input: <Counter size="sm" label={PLASTIC_LABEL[k].label} value={weekly.plastic[k]} onChange={(v) => setP(k, v)} max={60} />,
          }))}
        />
        <CheckinTable
          title="3 · Clothing"
          note="Your clothing score uses a rolling 90-day total, so one week doesn't swing it."
          rows={[
            { label: "New garments bought", unit: "items", prev: prev?.clothesNew, logged: t.clothesNew || null, input: <Counter size="sm" label="New garments this week" value={weekly.clothesNew} onChange={(v) => setWeekly((w) => ({ ...w, clothesNew: v }))} max={30} /> },
            { label: "Second-hand or swapped", unit: "items", prev: prev?.clothesSecondhand, logged: t.clothesSecondhand || null, input: <Counter size="sm" label="Second-hand garments this week" value={weekly.clothesSecondhand} onChange={(v) => setWeekly((w) => ({ ...w, clothesSecondhand: v }))} max={30} /> },
            { label: "Repairs", unit: "items", prev: prev?.repairs, logged: t.repairs || null, input: <Counter size="sm" label="Repairs this week" value={weekly.repairs} onChange={(v) => setWeekly((w) => ({ ...w, repairs: v }))} max={30} /> },
          ]}
        />
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-line bg-ivory px-5 py-4 md:px-7">
          <h2 className="font-display text-xl font-semibold">4 · Habits</h2>
          <p className="text-sm text-ink-soft">
            Habits change slowly, so these are carried over from <strong className="text-ink">{habitFrom}</strong>. Change only the ones that were different this week. A summary appears in Insights under &ldquo;Your current habits&rdquo;.
          </p>
        </div>
        <div className="divide-y divide-line">
          <HabitRow label="Leftovers usually" area="Food">
            <Select value={habits.leftovers} onChange={(v) => setHabits((h) => ({ ...h, leftovers: v as Habits["leftovers"] }))} options={Object.entries(LEFTOVER_LABEL)} label="Leftovers" />
          </HabitRow>
          <HabitRow label="Planned meals or used food up" area="Food">
            <Select value={habits.planning} onChange={(v) => setHabits((h) => ({ ...h, planning: v as Habits["planning"] }))} options={FREQ_OPTS.map((o) => [o.value, o.label])} label="Planning" />
          </HabitRow>
          <HabitRow label="Plastic waste went" area="Plastic">
            <Select value={habits.disposal} onChange={(v) => setHabits((h) => ({ ...h, disposal: v as Habits["disposal"] }))} options={Object.entries(DISPOSAL_LABEL)} label="Disposal" />
          </HabitRow>
          {REUSABLE_KINDS.map((k) => (
            <HabitRow key={k} label={`Used own ${k === "bag" ? "cloth bag" : k === "cutlery" ? "cutlery" : k}`} area="Plastic">
              <Select
                value={habits.reusables[k]}
                onChange={(v) => setHabits((h) => ({ ...h, reusables: { ...h.reusables, [k]: v as Habits["reusables"][typeof k] } }))}
                options={[...FREQ_OPTS.map((o) => [o.value, o.label] as [string, string]), ["na", "Doesn't apply"]]}
                label={`Reusable ${k}`}
              />
            </HabitRow>
          ))}
          <HabitRow label="Repaired or rewore instead of buying" area="Clothing">
            <Select value={habits.repair} onChange={(v) => setHabits((h) => ({ ...h, repair: v as Habits["repair"] }))} options={FREQ_OPTS.map((o) => [o.value, o.label])} label="Repair" />
          </HabitRow>
          <HabitRow label="Clothes you stopped wearing" area="Clothing">
            <Select value={habits.endOfUse} onChange={(v) => setHabits((h) => ({ ...h, endOfUse: v as Habits["endOfUse"] }))} options={Object.entries(END_OF_USE_LABEL)} label="End of use" />
          </HabitRow>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/methodology#weekly" className="text-sm text-ink-soft underline">
          How weekly check-ins are scored
        </Link>
        <Button type="submit" size="lg">
          <Check className="h-4 w-4" /> {prefill.editing ? "Update This Week" : "Confirm This Week"}
        </Button>
      </div>
    </form>
  );
}

function CheckinTable({ title, note, rows }: { title: string; note: string; rows: { label: string; unit: string; prev: number | null | undefined; logged: number | null; input: ReactNode }[] }) {
  return (
    <section className="border-t border-line first:border-t-0">
      <div className="bg-ivory px-5 py-4 md:px-7">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <p className="text-sm text-ink-soft">{note}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-y border-line text-left text-xs uppercase tracking-[0.1em] text-ink-mute">
              <th className="px-5 py-2 font-semibold md:px-7">Item</th>
              <th className="px-3 py-2 text-right font-semibold">Last week</th>
              <th className="px-3 py-2 text-right font-semibold">From your daily log</th>
              <th className="px-5 py-2 text-right font-semibold md:px-7">This week</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="px-5 py-3 font-semibold md:px-7">{r.label}</td>
                <td className="px-3 py-3 text-right tabular text-ink-soft">{r.prev ?? "–"}</td>
                <td className="px-3 py-3 text-right tabular text-ink-soft">{r.logged ?? "–"}</td>
                <td className="px-5 py-3 md:px-7">
                  <div className="flex justify-end">{r.input}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function HabitRow({ label, area, children }: { label: string; area: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 md:px-7">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-xs text-ink-mute">{area}</p>
      </div>
      {children}
    </div>
  );
}

function Select({ value, onChange, options, label }: { value: string | null; onChange: (v: string) => void; options: [string, string][]; label: string }) {
  return (
    <select aria-label={label} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="input w-auto min-w-56 py-2 text-sm">
      {value == null && <option value="">Not answered</option>}
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}
