"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CircleHelp, Save } from "lucide-react";
import { actions, useEcho } from "@/lib/state/store";
import { Button, Counter, LinkButton, LoadingPage, OptionCard, ProgressBar, Segmented } from "@/components/ui";
import { FoodContainer, PlasticCollection, PLASTIC_ITEM_META, PlasticItemIcon, WardrobeRail } from "@/components/assess/Visuals";
import { CATEGORY_META } from "@/lib/categories";
import { cn } from "@/lib/cn";
import { PLASTIC_ITEMS, REUSABLE_KINDS, type CategoryId, type Freq5, type ReusableKind, type ReuseFreq } from "@/lib/scoring/types";
import type { Answers, Barrier, DietFreq, KeepYears, WasteFreq } from "@/lib/state/types";

type Set = (patch: Partial<Answers>) => void;

interface StepDef {
  id: string;
  category: CategoryId | "wrap";
  title: string;
  subtitle?: ReactNode;
  scope?: "You" | "Your household";
  show?: (a: Answers) => boolean;
  answered: (a: Answers) => boolean;
  render: (a: Answers, set: Set, householdSize: number) => ReactNode;
}

const DIET: { value: DietFreq; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "3_5_week", label: "3–5× a week" },
  { value: "1_2_week", label: "1–2× a week" },
  { value: "2_3_month", label: "2–3× a month" },
  { value: "rarely", label: "Rarely / never" },
];
const FREQ: { value: Freq5; label: string }[] = [
  { value: "always", label: "Always" },
  { value: "often", label: "Often" },
  { value: "sometimes", label: "Sometimes" },
  { value: "rarely", label: "Rarely" },
  { value: "never", label: "Never" },
];

const has = (v: unknown) => v !== undefined;

function NotSure({ active, onClick, label = "Not sure" }: { active: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition", active ? "bg-ink text-ivory ring-ink" : "text-ink-soft ring-line hover:ring-ink/40")}
    >
      <CircleHelp className="h-4 w-4" aria-hidden /> {label}
    </button>
  );
}

function Choices<T extends string>({ value, onChange, options, columns = 1 }: { value: T | null | undefined; onChange: (v: T | null) => void; options: { value: T | null; title: string; description?: string; icon?: ReactNode }[]; columns?: 1 | 2 }) {
  return (
    <div role="radiogroup" className={cn("grid gap-3", columns === 2 && "sm:grid-cols-2")}>
      {options.map((o) => (
        <OptionCard key={String(o.value)} selected={value === o.value && value !== undefined} onClick={() => onChange(o.value)} title={o.title} description={o.description} icon={o.icon} />
      ))}
    </div>
  );
}

const WASTE_PRESETS = [
  { g: 0, label: "Almost none" },
  { g: 150, label: "Under 250 g" },
  { g: 375, label: "250–500 g" },
  { g: 750, label: "500 g–1 kg" },
  { g: 1250, label: "Over 1 kg" },
];

function wasteAnalogy(g: number) {
  if (g === 0) return "Almost nothing goes in the bin. Lovely.";
  if (g < 200) return `About ${Math.max(1, Math.round(g / 150))} katori of food.`;
  if (g < 600) return `Roughly ${Math.round(g / 150)} katoris, or a full plate of rice.`;
  if (g < 1200) return `About ${(g / 400).toFixed(1)} full plates of food.`;
  return `More than ${Math.floor(g / 400)} full plates of food.`;
}

export const STEPS: StepDef[] = [
  // ---------------- Food ----------------
  {
    id: "diet",
    category: "food",
    title: "How often do you eat home-cooked vegetarian and non-vegetarian meals?",
    subtitle: "Diet isn't scored. It helps ECHO tailor food suggestions.",
    scope: "You",
    answered: (a) => has(a.vegFreq) && has(a.nonVegFreq),
    render: (a, set) => (
      <div className="space-y-6">
        <div>
          <p className="mb-2 font-semibold">Vegetarian meals</p>
          <Segmented label="Vegetarian meals" value={a.vegFreq} onChange={(v) => set({ vegFreq: v })} options={DIET} />
        </div>
        <div>
          <p className="mb-2 font-semibold">Non-vegetarian meals</p>
          <Segmented label="Non-vegetarian meals" value={a.nonVegFreq} onChange={(v) => set({ nonVegFreq: v })} options={DIET} />
        </div>
      </div>
    ),
  },
  {
    id: "mealsOut",
    category: "food",
    title: "In a typical week, how many meals do you eat at a restaurant or as takeaway?",
    subtitle: "Include dhabas, canteens and cafés. Delivery comes next.",
    scope: "You",
    answered: (a) => has(a.mealsOut),
    render: (a, set) => (
      <div className="flex flex-col items-center gap-4 py-4">
        <Counter size="lg" label="Restaurant or takeaway meals per week" value={a.mealsOut ?? null} onChange={(v) => set({ mealsOut: v })} max={21} unit="meals" />
        <NotSure active={a.mealsOut === null} onClick={() => set({ mealsOut: null })} />
      </div>
    ),
  },
  {
    id: "deliveries",
    category: "food",
    title: "And how many meals do you order through delivery apps?",
    scope: "You",
    answered: (a) => has(a.deliveries),
    render: (a, set) => (
      <div className="flex flex-col items-center gap-4 py-4">
        <Counter size="lg" label="Delivery orders per week" value={a.deliveries ?? null} onChange={(v) => set({ deliveries: v })} max={21} unit="orders" />
        <NotSure active={a.deliveries === null} onClick={() => set({ deliveries: null })} />
      </div>
    ),
  },
  {
    id: "processed",
    category: "food",
    title: "How often do you eat packaged, processed or ready-to-eat food?",
    subtitle: "Instant noodles, chips, frozen or ready meals.",
    scope: "You",
    answered: (a) => has(a.processed),
    render: (a, set) => <Choices value={a.processed} onChange={(v) => set({ processed: v })} columns={2} options={DIET.map((d) => ({ value: d.value, title: d.label }))} />,
  },
  {
    id: "foodWaste",
    category: "food",
    title: "How much food does your household throw away in a typical week?",
    subtitle: "Include plate leftovers, spoiled food and anything cooked or bought but not eaten.",
    scope: "Your household",
    answered: (a) => has(a.foodWasteG),
    render: (a, set, hh) => {
      const g = a.foodWasteG;
      return (
        <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
          <div className="mx-auto">
            <FoodContainer grams={g ?? null} />
          </div>
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {WASTE_PRESETS.map((p) => (
                <button
                  key={p.g}
                  type="button"
                  aria-pressed={g === p.g}
                  onClick={() => set({ foodWasteG: p.g })}
                  className={cn("rounded-full px-3.5 py-2 text-sm font-semibold ring-1 transition", g === p.g ? "bg-[#9A4A28] text-ivory ring-[#9A4A28]" : "bg-paper ring-line hover:ring-terracotta")}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="waste-range" className="mb-1 flex items-baseline justify-between text-sm text-ink-soft">
                <span>Or set it exactly</span>
                <span className="font-display text-3xl font-semibold text-ink tabular">{g == null ? "–" : `${g.toLocaleString("en-IN")} g`}</span>
              </label>
              <input id="waste-range" type="range" min={0} max={2000} step={50} value={g ?? 0} onChange={(e) => set({ foodWasteG: Number(e.target.value) })} className="w-full" aria-valuetext={g == null ? "Not set" : `${g} grams per week`} />
            </div>
            <div className="rounded-2xl bg-terracotta-soft p-4 text-sm" aria-live="polite">
              {g == null ? (
                <span className="text-ink-soft">Not sure is fine. You can measure it this week with Quick Log.</span>
              ) : (
                <>
                  <p className="font-semibold text-ink">{wasteAnalogy(g)}</p>
                  <p className="mt-1 text-ink-soft">
                    Shared across {hh} {hh === 1 ? "person" : "people"}, that&apos;s about <strong className="text-ink">{Math.round(g / hh)} g per person</strong> a week.
                  </p>
                </>
              )}
            </div>
            <NotSure active={g === null} onClick={() => set({ foodWasteG: null })} />
          </div>
        </div>
      );
    },
  },
  {
    id: "wasteFreq",
    category: "food",
    title: "How often does edible food get thrown away at home?",
    subtitle: "Edible means it could have been eaten: not peels or bones.",
    scope: "Your household",
    answered: (a) => has(a.wasteFreq),
    render: (a, set) => (
      <Choices<WasteFreq>
        value={a.wasteFreq}
        onChange={(v) => set({ wasteFreq: v })}
        columns={2}
        options={[
          { value: "almost_never", title: "Almost never" },
          { value: "1_2_week", title: "Once or twice a week" },
          { value: "3_4_week", title: "3–4 times a week" },
          { value: "daily", title: "Almost daily" },
          { value: null, title: "Not sure" },
        ]}
      />
    ),
  },
  {
    id: "leftovers",
    category: "food",
    title: "What usually happens to leftover food?",
    scope: "Your household",
    answered: (a) => has(a.leftovers),
    render: (a, set) => (
      <Choices
        value={a.leftovers}
        onChange={(v) => set({ leftovers: v })}
        columns={2}
        options={[
          { value: "eaten", title: "Eaten later", description: "Reheated or turned into another meal" },
          { value: "shared", title: "Shared or given away", description: "Neighbours, helpers, people in need" },
          { value: "composted", title: "Composted or fed to animals" },
          { value: "mixed", title: "Some kept, some thrown" },
          { value: "binned", title: "Usually thrown away" },
        ]}
      />
    ),
  },
  {
    id: "planning",
    category: "food",
    title: "Do you plan meals, or check what needs using up, before cooking or shopping?",
    scope: "You",
    answered: (a) => has(a.planning),
    render: (a, set) => <Choices value={a.planning} onChange={(v) => set({ planning: v })} columns={2} options={FREQ.map((f) => ({ value: f.value, title: f.label }))} />,
  },
  // ---------------- Plastic ----------------
  {
    id: "plasticItems",
    category: "plastic",
    title: "In a typical week, how many of these single-use items do you use?",
    subtitle: "Each item counts in one place only. A juice bottle is a packaged drink, not a water bottle.",
    scope: "You",
    answered: (a) => PLASTIC_ITEMS.every((k) => has(a.plastic?.[k])),
    render: (a, set) => {
      const counts = a.plastic ?? {};
      const total = PLASTIC_ITEMS.reduce((s, k) => s + (counts[k] ?? 0), 0);
      const unsure = PLASTIC_ITEMS.filter((k) => counts[k] === null).length;
      return (
        <div className="space-y-5">
          <PlasticCollection counts={counts} />
          <p className="text-sm text-ink-soft" aria-live="polite">
            <strong className="text-ink">{total} items a week</strong>
            {total > 0 && <> is about {(total * 52).toLocaleString("en-IN")} a year at this rate.</>}
            {unsure > 0 && <> {unsure} marked not sure.</>}
          </p>
          <ul className="divide-y divide-line rounded-2xl bg-paper ring-1 ring-line">
            {PLASTIC_ITEMS.map((k) => (
              <li key={k} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <PlasticItemIcon item={k} className="h-8 w-8" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{PLASTIC_ITEM_META[k].label}</p>
                  <p className="text-xs text-ink-mute">{PLASTIC_ITEM_META[k].hint}</p>
                </div>
                <Counter size="sm" label={PLASTIC_ITEM_META[k].label} value={counts[k] ?? null} onChange={(v) => set({ plastic: { ...counts, [k]: v } })} max={60} />
                <NotSure active={counts[k] === null} onClick={() => set({ plastic: { ...counts, [k]: null } })} label="?" />
              </li>
            ))}
          </ul>
          {PLASTIC_ITEMS.some((k) => counts[k] === undefined) && (
            <Button variant="ghost" size="sm" onClick={() => set({ plastic: Object.fromEntries(PLASTIC_ITEMS.map((k) => [k, counts[k] === undefined ? 0 : counts[k]])) })}>
              <Check className="h-4 w-4" /> Set the rest to zero
            </Button>
          )}
        </div>
      );
    },
  },
  {
    id: "reusables",
    category: "plastic",
    title: "When the moment comes, how often do you use your own reusable?",
    subtitle: "Choose “Doesn't apply” if the situation doesn't come up for you, so it isn't counted.",
    scope: "You",
    answered: (a) => REUSABLE_KINDS.every((k) => has(a.reusables?.[k])),
    render: (a, set) => {
      const r = a.reusables ?? {};
      const labels: Record<ReusableKind, string> = {
        bottle: "Water bottle, when thirsty out",
        bag: "Cloth bag, when shopping",
        container: "Container or tiffin, for takeaway",
        cup: "Cup or tumbler, for tea or coffee out",
        cutlery: "Own spoon or cutlery, when eating out",
      };
      const opts: { value: ReuseFreq; label: string }[] = [...FREQ, { value: "na", label: "Doesn't apply" }];
      return (
        <ul className="space-y-4">
          {REUSABLE_KINDS.map((k) => (
            <li key={k} className="rounded-2xl bg-paper p-4 ring-1 ring-line">
              <p className="mb-2 font-semibold">{labels[k]}</p>
              <Segmented size="sm" label={labels[k]} value={r[k]} onChange={(v) => set({ reusables: { ...r, [k]: v } })} options={opts} />
            </li>
          ))}
        </ul>
      );
    },
  },
  {
    id: "disposal",
    category: "plastic",
    title: "What usually happens to your plastic waste?",
    scope: "Your household",
    answered: (a) => has(a.disposal),
    render: (a, set) => (
      <Choices
        value={a.disposal}
        onChange={(v) => set({ disposal: v })}
        options={[
          { value: "handover", title: "Separated and given to a collector, kabadiwala or recycler" },
          { value: "segregate", title: "Separated from wet waste at home" },
          { value: "reuse_then_bin", title: "Reused where possible, then into general waste" },
          { value: "general", title: "Into general household waste" },
          { value: "unsure", title: "I'm not sure what happens to it" },
        ]}
      />
    ),
  },
  {
    id: "collection",
    category: "plastic",
    title: "How is household waste collected where you live?",
    subtitle: "This isn't scored. It helps ECHO avoid blaming you for gaps in local infrastructure.",
    scope: "Your household",
    answered: (a) => has(a.collection),
    render: (a, set) => (
      <Choices
        value={a.collection}
        onChange={(v) => set({ collection: v })}
        columns={2}
        options={[
          { value: "separate", title: "Wet and dry collected separately" },
          { value: "mixed", title: "Everything collected together" },
          { value: "private", title: "Private collector or recycling service" },
          { value: "none", title: "No regular collection" },
          { value: "unsure", title: "Not sure" },
        ]}
      />
    ),
  },
  // ---------------- Clothing ----------------
  {
    id: "clothesNew",
    category: "clothing",
    title: "How many brand-new clothing items have you bought in the last 90 days?",
    subtitle: "Count garments like shirts, kurtas, jeans, dresses and shoes. Skip socks and innerwear.",
    scope: "You",
    answered: (a) => has(a.clothesNew90),
    render: (a, set) => (
      <div className="space-y-5">
        <WardrobeRail count={a.clothesNew90 ?? 0} />
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Counter size="lg" label="New garments in 90 days" value={a.clothesNew90 ?? null} onChange={(v) => set({ clothesNew90: v, essentialCount: Math.min(a.essentialCount ?? v, v) })} max={60} unit="items" />
          <NotSure active={a.clothesNew90 === null} onClick={() => set({ clothesNew90: null })} />
        </div>
      </div>
    ),
  },
  {
    id: "clothesSecondhand",
    category: "clothing",
    title: "And how many second-hand, swapped or hand-me-down items?",
    subtitle: "Second-hand clothing doesn't count against your new-purchase total.",
    scope: "You",
    answered: (a) => has(a.clothesSecondhand90),
    render: (a, set) => (
      <div className="space-y-5">
        <WardrobeRail count={a.clothesNew90 ?? 0} secondhand={a.clothesSecondhand90 ?? 0} />
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Counter size="lg" label="Second-hand garments in 90 days" value={a.clothesSecondhand90 ?? null} onChange={(v) => set({ clothesSecondhand90: v })} max={60} unit="items" />
          <NotSure active={a.clothesSecondhand90 === null} onClick={() => set({ clothesSecondhand90: null })} />
        </div>
      </div>
    ),
  },
  {
    id: "essential",
    category: "clothing",
    title: "Which of your new items were essential replacements?",
    subtitle: "Tap a garment to switch it between Need (replacing something worn out) and Want (trend, sale or impulse).",
    scope: "You",
    show: (a) => (a.clothesNew90 ?? 0) > 0,
    answered: (a) => has(a.essentialCount),
    render: (a, set) => {
      const n = a.clothesNew90 ?? 0;
      const e = Math.min(a.essentialCount ?? 0, n);
      return (
        <div className="space-y-4">
          <WardrobeRail count={n} essential={e} onToggle={(i) => set({ essentialCount: i < e ? i : i + 1 })} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm" aria-live="polite">
              <strong>{e}</strong> essential · <strong>{n - e}</strong> discretionary
            </p>
            <Counter size="sm" label="Essential replacements" value={e} onChange={(v) => set({ essentialCount: v })} max={n} />
          </div>
        </div>
      );
    },
  },
  {
    id: "fastFashion",
    category: "clothing",
    title: "How often do you buy because of a trend, a sale or a new drop?",
    scope: "You",
    answered: (a) => has(a.fastFashion),
    render: (a, set) => <Choices value={a.fastFashion} onChange={(v) => set({ fastFashion: v })} columns={2} options={FREQ.map((f) => ({ value: f.value, title: f.label }))} />,
  },
  {
    id: "repair",
    category: "clothing",
    title: "How often do you repair, alter or rewear clothes instead of buying new?",
    subtitle: "Sewing a button, taking something to the tailor, restyling an old piece.",
    scope: "You",
    answered: (a) => has(a.repair),
    render: (a, set) => <Choices value={a.repair} onChange={(v) => set({ repair: v })} columns={2} options={FREQ.map((f) => ({ value: f.value, title: f.label }))} />,
  },
  {
    id: "endOfUse",
    category: "clothing",
    title: "What do you usually do with clothes you no longer wear?",
    scope: "You",
    answered: (a) => has(a.endOfUse),
    render: (a, set) => (
      <Choices
        value={a.endOfUse}
        onChange={(v) => set({ endOfUse: v })}
        columns={2}
        options={[
          { value: "donate", title: "Donate, pass on or resell" },
          { value: "upcycle", title: "Repurpose or upcycle", description: "Cleaning cloths, bags, quilts" },
          { value: "store", title: "Keep them, unused" },
          { value: "bin", title: "Throw them away" },
          { value: "na", title: "I haven't let go of any yet" },
        ]}
      />
    ),
  },
  {
    id: "keepYears",
    category: "clothing",
    title: "How long do you usually keep wearing a garment?",
    subtitle: "Not scored. It helps tailor clothing suggestions.",
    scope: "You",
    answered: (a) => has(a.keepYears),
    render: (a, set) => (
      <Choices<KeepYears>
        value={a.keepYears}
        onChange={(v) => set({ keepYears: v })}
        columns={2}
        options={[
          { value: "lt1", title: "Less than a year" },
          { value: "1_2", title: "1–2 years" },
          { value: "3_5", title: "3–5 years" },
          { value: "5plus", title: "More than 5 years" },
        ]}
      />
    ),
  },
  // ---------------- Wrap ----------------
  {
    id: "barriers",
    category: "wrap",
    title: "What makes sustainable choices harder for you?",
    subtitle: "Choose any that apply. ECHO uses this to favour suggestions that fit your life.",
    answered: (a) => (a.barriers?.length ?? 0) > 0,
    render: (a, set) => {
      const b = a.barriers ?? [];
      const toggle = (x: Barrier) => {
        if (x === "none") return set({ barriers: b.includes("none") ? [] : ["none"] });
        const next = b.includes(x) ? b.filter((y) => y !== x) : [...b.filter((y) => y !== "none"), x];
        set({ barriers: next });
      };
      const opts: { v: Barrier; t: string }[] = [
        { v: "convenience", t: "Convenience and time" },
        { v: "cost", t: "Sustainable options cost more" },
        { v: "infrastructure", t: "No recycling or waste infrastructure nearby" },
        { v: "alternatives", t: "Alternatives are hard to find" },
        { v: "household", t: "Household or social habits" },
        { v: "information", t: "Not enough information" },
        { v: "none", t: "Nothing much, it's not hard for me" },
      ];
      return (
        <div role="group" className="grid gap-3 sm:grid-cols-2">
          {opts.map((o) => (
            <OptionCard key={o.v} role="checkbox" selected={b.includes(o.v)} onClick={() => toggle(o.v)} title={o.t} />
          ))}
        </div>
      );
    },
  },
];

const SECTION_BG = { food: "bg-terracotta-soft/40", plastic: "bg-sky-soft/50", clothing: "bg-lavender-soft/50", wrap: "bg-sage-soft/40" } as const;

export function Questionnaire() {
  const { ready, state } = useEcho();
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const answers = useMemo(() => state?.assessment?.answers ?? {}, [state?.assessment?.answers]);
  const visible = useMemo(() => STEPS.map((s, i) => ({ s, i })).filter(({ s }) => !s.show || s.show(answers)), [answers]);
  const rawStep = state?.assessment?.step ?? 0;
  const isReview = rawStep >= STEPS.length;
  const pos = isReview ? visible.length : Math.max(0, visible.findIndex(({ i }) => i >= rawStep));
  const current = isReview ? null : visible[pos]?.s;

  useEffect(() => {
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [rawStep]);

  if (!ready) return <LoadingPage />;
  if (!state || !state.profile) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Let&apos;s set you up first</h1>
        <p className="mt-2 text-ink-soft">A couple of quick details, then the questionnaire.</p>
        <LinkButton href="/start" className="mt-6">
          Get started
        </LinkButton>
      </div>
    );
  }

  const hh = state.profile.householdSize;
  const set: Set = (patch) => actions.updateAnswers(patch);
  const goTo = (p: number) => actions.setStep(p >= visible.length ? STEPS.length : visible[Math.max(0, p)].i);
  const answeredCount = visible.filter(({ s }) => s.answered(answers)).length;
  const progress = (Math.min(pos, visible.length) / visible.length) * 100;
  const cat = current?.category ?? "wrap";
  const meta = cat !== "wrap" ? CATEGORY_META[cat] : null;
  const Icon = meta?.icon;
  const sectionSteps = visible.filter(({ s }) => s.category === cat);
  const sectionPos = sectionSteps.findIndex(({ s }) => s === current);

  return (
    <div className={cn("min-h-[80vh] transition-colors duration-500", SECTION_BG[cat])}>
      <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 md:pt-10">
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 font-semibold text-ink-soft">
              {(["food", "plastic", "clothing"] as const).map((c) => {
                const M = CATEGORY_META[c];
                return (
                  <span key={c} className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs", c === cat ? cn(M.bg, "text-ink") : "bg-sand text-ink-mute")}>
                    <M.icon className="h-3.5 w-3.5" aria-hidden /> {M.label}
                  </span>
                );
              })}
            </span>
            <span className="flex items-center gap-1 text-xs text-ink-mute">
              <Save className="h-3.5 w-3.5" aria-hidden /> Saved automatically
            </span>
          </div>
          <ProgressBar value={progress} label="Questionnaire progress" />
        </div>

        {current ? (
          <section key={current.id} aria-labelledby="q-title" className="animate-rise">
            <div className="mb-5 flex items-center gap-3">
              {Icon && meta && (
                <span className={cn("grid h-11 w-11 place-items-center rounded-2xl", meta.bg)}>
                  <Icon className="h-5 w-5 text-ink" aria-hidden />
                </span>
              )}
              <p className="text-sm font-semibold text-ink-soft">
                {meta ? meta.label : "Last one"} · {sectionPos + 1} of {sectionSteps.length}
                {current.scope && <span className="ml-2 rounded-full bg-paper px-2 py-0.5 text-xs ring-1 ring-line">{current.scope}</span>}
              </p>
            </div>
            <h1 id="q-title" ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold leading-snug outline-none md:text-[2.1rem]">
              {current.title}
            </h1>
            {current.subtitle && <p className="mt-2 text-ink-soft">{current.subtitle}</p>}
            <div className="mt-7">{current.render(answers, set, hh)}</div>
          </section>
        ) : (
          <Review answers={answers} visible={visible.map((v) => v.s)} onEdit={(id) => actions.setStep(STEPS.findIndex((s) => s.id === id))} />
        )}

        <div className="sticky bottom-20 z-10 mt-10 flex items-center justify-between gap-3 rounded-full bg-paper/90 p-2 shadow-lift ring-1 ring-line backdrop-blur lg:bottom-4">
          <Button variant="ghost" onClick={() => (pos === 0 ? router.push("/start") : goTo(pos - 1))}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <span className="hidden text-xs text-ink-mute sm:inline">
            {answeredCount} of {visible.length} answered
          </span>
          {current ? (
            <Button onClick={() => goTo(pos + 1)}>
              {current.answered(answers) ? "Next" : "Skip"} <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={() => {
                actions.completeAssessment();
                router.push("/results");
              }}
            >
              See my ECHO Score <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Review({ answers, visible, onEdit }: { answers: Answers; visible: StepDef[]; onEdit: (id: string) => void }) {
  const missing = visible.filter((s) => !s.answered(answers));
  return (
    <section className="animate-rise" aria-labelledby="review-h">
      <h1 id="review-h" tabIndex={-1} className="font-display text-3xl font-semibold md:text-4xl">
        Ready for your ECHO Score.
      </h1>
      <p className="mt-2 text-ink-soft">
        {missing.length === 0
          ? "You answered everything. Thank you for being honest with yourself."
          : `${missing.length} question${missing.length === 1 ? " was" : "s were"} skipped or partly answered. That's fine: skipped answers are left out rather than counted as zero, and your score will be marked as incomplete.`}
      </p>
      {missing.length > 0 && (
        <ul className="mt-6 divide-y divide-line rounded-2xl bg-paper ring-1 ring-line">
          {missing.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span>{s.title}</span>
              <button type="button" onClick={() => onEdit(s.id)} className="shrink-0 font-semibold text-forest underline underline-offset-2">
                Answer
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-sm text-ink-mute">
        Scores are a provisional, experimental measure of reported habits. <Link href="/methodology" className="underline">How scoring works</Link>
      </p>
    </section>
  );
}
