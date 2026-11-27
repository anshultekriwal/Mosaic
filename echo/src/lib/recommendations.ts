import { calculateScore, perPersonFoodWaste, plasticTotal } from "./scoring/engine";
import { FREQ_SCORE } from "./scoring/engine";
import { REUSABLE_KINDS, type CategoryId, type Freq5, type ScoreInputs, type ScoreResult } from "./scoring/types";
import type { Answers, Barrier, Goal, GoalMetric } from "./state/types";

export type Effort = "Low" | "Medium" | "Higher";
export type Cost = "Free" | "Low-cost" | "May cost more";

export interface RecContext {
  inputs: ScoreInputs;
  result: ScoreResult;
  answers: Answers;
  barriers: Barrier[];
}

export interface GoalTemplate {
  title: string;
  metric: GoalMetric;
  comparator: Goal["comparator"];
  target: number;
  weeks: number;
}

interface Template {
  id: string;
  category: CategoryId;
  indicator: string;
  title: string;
  applies: (c: RecContext) => boolean;
  observation: (c: RecContext) => string;
  why: string;
  how: string[];
  effort: Effort;
  cost: Cost;
  measure: string;
  learnId?: string;
  /** Inputs after the change, for an honest score simulation. */
  simulate?: (i: ScoreInputs) => ScoreInputs;
  goal?: (c: RecContext) => GoalTemplate | null;
  /** Extra context shown when this applies, e.g. about local infrastructure. */
  context?: (c: RecContext) => string | null;
}

export interface Recommendation extends Omit<Template, "applies" | "observation" | "simulate" | "goal" | "context"> {
  observation: string;
  /** Simulated change in overall score if this change were made and sustained. */
  scoreGain: number;
  categoryGain: number;
  priority: number;
  goal: GoalTemplate | null;
  context: string | null;
}

const P = (i: ScoreInputs, patch: Partial<ScoreInputs["plastic"]>): ScoreInputs => ({ ...i, plastic: { ...i.plastic, ...patch } });
const half = (n: number | null) => (n == null ? 0 : Math.floor(n / 2));
const n = (x: number | null | undefined) => x ?? 0;
const weak = (f: Freq5 | null | undefined) => f === "sometimes" || f === "rarely" || f === "never";

const TEMPLATES: Template[] = [
  // ---------- Food ----------
  {
    id: "food-use-first",
    category: "food",
    indicator: "avoidable",
    title: "Create a 'use first' shelf",
    applies: (c) => n(c.inputs.avoidableWastePerWeek) >= 1 || n(perPersonFoodWaste(c.inputs)) > 150,
    observation: (c) =>
      `You reported throwing away edible food about ${fmt(c.inputs.avoidableWastePerWeek ?? 0)} time(s) a week${
        perPersonFoodWaste(c.inputs) != null ? `, around ${Math.round(perPersonFoodWaste(c.inputs)!)} g per person` : ""
      }.`,
    why: "Most avoidable food waste comes from food that is forgotten until it spoils. Making it visible is the simplest fix.",
    how: [
      "Pick one shelf or box in the fridge and label it 'use first'",
      "Move opened packets, cut vegetables and leftovers there",
      "Check it before you cook or order",
    ],
    effort: "Low",
    cost: "Free",
    measure: "Count the times edible food goes in the bin each week.",
    learnId: "food-use-first",
    simulate: (i) => ({
      ...i,
      avoidableWastePerWeek: i.avoidableWastePerWeek == null ? null : i.avoidableWastePerWeek / 2,
      foodWasteHouseholdG: i.foodWasteHouseholdG == null ? null : i.foodWasteHouseholdG * 0.75,
    }),
    goal: (c) =>
      c.inputs.avoidableWastePerWeek == null
        ? null
        : {
            title: `Throw away edible food no more than ${Math.floor(c.inputs.avoidableWastePerWeek / 2)} time(s) a week`,
            metric: "avoidableCount",
            comparator: "lte",
            target: Math.floor(c.inputs.avoidableWastePerWeek / 2),
            weeks: 2,
          },
  },
  {
    id: "food-leftover-meal",
    category: "food",
    indicator: "leftovers",
    title: "Plan one leftover meal a week",
    applies: (c) => c.inputs.leftovers === "mixed" || c.inputs.leftovers === "binned",
    observation: () => "You said leftovers often end up in the bin.",
    why: "Leftovers are food that has already been bought and cooked. Eating them saves the waste and a meal's cost.",
    how: ["Pick a day for a leftover meal (rice into pulao, dal into paratha)", "Store leftovers in clear containers at eye level", "Share extras with neighbours or helpers the same day"],
    effort: "Low",
    cost: "Free",
    measure: "Note at check-in what usually happens to leftovers.",
    simulate: (i) => ({ ...i, leftovers: "eaten" }),
    goal: (c) => scoreGoal(c, "food", "Bring your Food score up by eating leftovers"),
  },
  {
    id: "food-plan",
    category: "food",
    indicator: "planning",
    title: "Check before you shop or cook",
    applies: (c) => weak(c.inputs.planning),
    observation: (c) => `You plan meals or check what needs using up ${c.inputs.planning === "sometimes" ? "only sometimes" : "rarely"}.`,
    why: "Buying what is already at home is one of the most common routes to spoiled food.",
    how: ["Take a photo of the fridge before going out", "Write a three-line list: what needs using, what's missing, what's for dinner", "Buy perishables in smaller amounts more often"],
    effort: "Low",
    cost: "Free",
    measure: "Update your planning habit at your weekly check-in.",
    simulate: (i) => ({ ...i, planning: "often" }),
    goal: (c) => scoreGoal(c, "food", "Raise your Food score through planning"),
  },
  {
    id: "food-compost",
    category: "food",
    indicator: "leftovers",
    title: "Keep wet waste separate for composting",
    applies: (c) => c.inputs.leftovers === "binned" || n(perPersonFoodWaste(c.inputs)) > 300,
    observation: () => "A fair amount of food waste goes out with the rest of the rubbish.",
    why: "Separated food scraps can become compost instead of mixing with, and contaminating, dry recyclables.",
    how: ["Keep a small lidded container for peels and scraps", "Ask your society or ward whether wet waste is collected separately", "If you have space, try a simple two-pot home compost"],
    effort: "Medium",
    cost: "Low-cost",
    measure: "Report leftovers as 'composted' when that's what happens.",
    learnId: "food-compost",
    simulate: (i) => ({ ...i, leftovers: i.leftovers === "binned" ? "composted" : i.leftovers }),
  },
  {
    id: "food-measure",
    category: "food",
    indicator: "foodWaste",
    title: "Measure your food waste for one week",
    applies: (c) => c.inputs.foodWasteHouseholdG == null,
    observation: () => "You weren't sure how much food your household throws away.",
    why: "It's hard to change what you can't see. One week of rough logging gives you a real starting number.",
    how: ["Use Quick Log each time food goes in the bin", "Estimate: a katori is about 150 g, a full plate about 400 g", "Confirm the total at your weekly check-in"],
    effort: "Low",
    cost: "Free",
    measure: "A food-waste number at your next check-in.",
  },
  // ---------- Plastic ----------
  {
    id: "plastic-bottle",
    category: "plastic",
    indicator: "singleUse",
    title: "Carry and refill a bottle you already own",
    applies: (c) => n(c.inputs.plastic.waterBottles) >= 2,
    observation: (c) => `You use about ${c.inputs.plastic.waterBottles} single-use water bottles a week.`,
    why: "A bottle is used for minutes but the plastic lasts far longer. Refilling one you already own costs nothing.",
    how: ["Use any bottle you already have; no need to buy a new one", "Fill it the night before and keep it by your bag", "Ask cafés and offices to refill it"],
    effort: "Low",
    cost: "Free",
    measure: "Single-use bottles in your weekly check-in.",
    simulate: (i) => P(i, { waterBottles: half(i.plastic.waterBottles) }),
    goal: (c) => ({
      title: `Use ${half(c.inputs.plastic.waterBottles)} or fewer single-use bottles a week`,
      metric: "waterBottles",
      comparator: "lte",
      target: half(c.inputs.plastic.waterBottles),
      weeks: 2,
    }),
  },
  {
    id: "plastic-bag",
    category: "plastic",
    indicator: "singleUse",
    title: "Keep a cloth bag where you'll use it",
    applies: (c) => n(c.inputs.plastic.carryBags) >= 2,
    observation: (c) => `You take about ${c.inputs.plastic.carryBags} plastic carry bags a week.`,
    why: "Carry bags are among the most common single-use items, and the easiest to replace with something you have.",
    how: ["Fold a cloth bag into your daily bag or two-wheeler", "Keep a spare by the door", "Say 'no bag' before the item is packed"],
    effort: "Low",
    cost: "Free",
    measure: "Carry bags in your weekly check-in.",
    simulate: (i) => P(i, { carryBags: half(i.plastic.carryBags) }),
    goal: (c) => ({
      title: `Take ${half(c.inputs.plastic.carryBags)} or fewer plastic bags a week`,
      metric: "carryBags",
      comparator: "lte",
      target: half(c.inputs.plastic.carryBags),
      weeks: 2,
    }),
  },
  {
    id: "plastic-cutlery",
    category: "plastic",
    indicator: "singleUse",
    title: "Switch off cutlery in delivery apps",
    applies: (c) => n(c.inputs.plastic.cutlery) >= 1,
    observation: (c) => `You use about ${c.inputs.plastic.cutlery} disposable cutlery or straw items a week.`,
    why: "At home you already have spoons. The opt-out takes one tap.",
    how: ["Turn off 'send cutlery' in each delivery app", "Decline straws when ordering drinks", "Keep a spoon in your work bag"],
    effort: "Low",
    cost: "Free",
    measure: "Cutlery and straws in your weekly check-in.",
    learnId: "plastic-cutlery",
    simulate: (i) => P(i, { cutlery: 0 }),
    goal: (c) => {
      const t = plasticTotal(c.inputs.plastic).total;
      return t == null ? null : { title: `Keep single-use plastic to ${Math.max(0, t - n(c.inputs.plastic.cutlery))} items a week`, metric: "singleUseItems", comparator: "lte", target: Math.max(0, t - n(c.inputs.plastic.cutlery)), weeks: 2 };
    },
  },
  {
    id: "plastic-takeaway",
    category: "plastic",
    indicator: "singleUse",
    title: "Cut one takeaway container a week",
    applies: (c) => n(c.inputs.plastic.foodPackaging) >= 3,
    observation: (c) => `About ${c.inputs.plastic.foodPackaging} takeaway containers or food packets reach you each week.`,
    why: "Food packaging is often greasy and hard to recycle. Fewer orders, or bigger shared ones, mean fewer containers.",
    how: ["Combine two small orders into one", "Eat in when you're already out", "Carry your own tiffin to a local eatery that will fill it"],
    effort: "Medium",
    cost: "Free",
    measure: "Takeaway containers in your weekly check-in.",
    simulate: (i) => P(i, { foodPackaging: Math.max(0, n(i.plastic.foodPackaging) - 2) }),
    goal: (c) => ({
      title: `${Math.max(0, n(c.inputs.plastic.foodPackaging) - 1)} or fewer takeaway containers a week`,
      metric: "foodPackaging",
      comparator: "lte",
      target: Math.max(0, n(c.inputs.plastic.foodPackaging) - 1),
      weeks: 2,
    }),
  },
  {
    id: "plastic-beverages",
    category: "plastic",
    indicator: "singleUse",
    title: "Swap some packaged drinks",
    applies: (c) => n(c.inputs.plastic.beverages) >= 3,
    observation: (c) => `You have about ${c.inputs.plastic.beverages} packaged drinks a week.`,
    why: "Each packaged drink adds a bottle, carton or can. Home-made nimbu pani, chaas or tea in your own cup avoids it.",
    how: ["Make one drink at home and carry it", "Choose fresh juice or tea from stalls that use glasses", "Buy larger packs over many small ones"],
    effort: "Medium",
    cost: "Free",
    measure: "Packaged drinks in your weekly check-in.",
    simulate: (i) => P(i, { beverages: half(i.plastic.beverages) }),
    goal: (c) => {
      const t = plasticTotal(c.inputs.plastic).total;
      return t == null ? null : { title: `Keep single-use plastic to ${t - Math.ceil(n(c.inputs.plastic.beverages) / 2)} items a week`, metric: "singleUseItems", comparator: "lte", target: t - Math.ceil(n(c.inputs.plastic.beverages) / 2), weeks: 2 };
    },
  },
  {
    id: "plastic-cups",
    category: "plastic",
    indicator: "singleUse",
    title: "Bring your own cup",
    applies: (c) => n(c.inputs.plastic.cupsPlates) >= 2,
    observation: (c) => `You use about ${c.inputs.plastic.cupsPlates} disposable cups or plates a week.`,
    why: "Disposable cups at tea stalls and events add up quickly, and many are plastic-lined paper that can't easily be recycled.",
    how: ["Keep a steel tumbler at work or college", "Ask for a glass at tea stalls", "Use reusable plates at home gatherings"],
    effort: "Low",
    cost: "Free",
    measure: "Disposable cups and plates in your weekly check-in.",
    simulate: (i) => P(i, { cupsPlates: half(i.plastic.cupsPlates) }),
  },
  {
    id: "plastic-reusable-default",
    category: "plastic",
    indicator: "reusables",
    title: "Make reusables the default, not the exception",
    applies: (c) => {
      const r = REUSABLE_KINDS.map((k) => c.inputs.reusables[k]).filter((x): x is Freq5 => x != null && x !== "na");
      return r.length > 0 && r.reduce((s, x) => s + FREQ_SCORE[x], 0) / r.length < 60;
    },
    observation: () => "You own or could use reusables, but they often stay at home.",
    why: "Having a reusable only helps when it's with you at the moment you need it.",
    how: ["Pack a 'go kit': bottle, bag, spoon", "Keep it in the bag you carry every day", "Restock it as soon as you get home"],
    effort: "Low",
    cost: "Free",
    measure: "Update how often you use reusables at your check-in.",
    simulate: (i) => ({
      ...i,
      reusables: Object.fromEntries(REUSABLE_KINDS.map((k) => [k, i.reusables[k] === "na" ? "na" : i.reusables[k] == null ? null : "often"])) as ScoreInputs["reusables"],
    }),
    goal: (c) => scoreGoal(c, "plastic", "Raise your Plastic score with reusables"),
  },
  {
    id: "plastic-segregate",
    category: "plastic",
    indicator: "disposal",
    title: "Keep dry plastic clean and separate",
    applies: (c) => c.inputs.disposal === "general" || c.inputs.disposal === "unsure" || c.inputs.disposal === "reuse_then_bin",
    observation: (c) => (c.inputs.disposal === "unsure" ? "You weren't sure what happens to your plastic waste." : "Your plastic waste mostly goes in with general waste."),
    why: "Clean, dry plastic kept apart from food waste is much more likely to be recycled.",
    how: ["Keep a second bag or box for dry waste", "Rinse food containers before putting them in", "Give it to the dry-waste collection or a local scrap dealer (kabadiwala) who buys it"],
    effort: "Low",
    cost: "Free",
    measure: "Update your disposal habit at your check-in.",
    learnId: "plastic-segregation",
    simulate: (i) => ({ ...i, disposal: "segregate" }),
    context: (c) =>
      c.inputs.collection === "mixed" || c.inputs.collection === "none"
        ? "Your area collects waste together or not at all. That's an infrastructure gap, not a personal failure. Separating still helps if a scrap dealer or recycler takes dry waste, and you can raise separate collection with your residents' association or ward office."
        : null,
    goal: (c) => scoreGoal(c, "plastic", "Raise your Plastic score by segregating"),
  },
  // ---------- Clothing ----------
  {
    id: "clothing-48h",
    category: "clothing",
    indicator: "newItems",
    title: "Try a 48-hour pause before buying",
    applies: (c) => n(c.inputs.clothesNew90) >= 4 || c.answers.fastFashion === "often" || c.answers.fastFashion === "always",
    observation: (c) => {
      const n = Math.round(c.inputs.clothesNew90 ?? 0);
      const a = c.answers;
      const wants = a.clothesNew90 && a.essentialCount != null ? a.clothesNew90 - a.essentialCount : null;
      return `You've bought about ${n} new garment${n === 1 ? "" : "s"} in the last 90 days.${
        wants && wants > 0 ? ` In your assessment, ${wants} of ${a.clothesNew90} were wants rather than needs.` : ""
      }`;
    },
    why: "Trend and sale purchases are often decided in seconds. A short wait lets the impulse pass, or confirms you'll really wear it.",
    how: ["Add it to your cart or wishlist, then close the app", "Come back after 48 hours and decide", "Ask: will I wear this at least 30 times?"],
    effort: "Low",
    cost: "Free",
    measure: "New garments in your weekly check-in.",
    learnId: "clothing-48h",
    simulate: (i) => ({ ...i, clothesNew90: i.clothesNew90 == null ? null : Math.floor(i.clothesNew90 / 2) }),
    goal: () => ({ title: "No new garments for 4 weeks", metric: "clothesNew", comparator: "lte", target: 0, weeks: 4 }),
  },
  {
    id: "clothing-repair",
    category: "clothing",
    indicator: "repair",
    title: "Repair one thing this month",
    applies: (c) => weak(c.inputs.repair),
    observation: (c) => `You repair or rewear clothes ${c.inputs.repair === "sometimes" ? "only sometimes" : c.inputs.repair === "rarely" ? "rarely" : "never"}.`,
    why: "Repair keeps a garment in use for longer, and the most sustainable garment is usually one you already own.",
    how: ["Pick one item with a loose button, seam or hem", "Fix it at home, or take it to a local tailor", "Log it with Quick Log"],
    effort: "Low",
    cost: "Low-cost",
    measure: "Repairs logged, and your repair habit at check-in.",
    learnId: "clothing-repair",
    simulate: (i) => ({ ...i, repair: "often" }),
    goal: (c) => scoreGoal(c, "clothing", "Raise your Clothing score through repair"),
  },
  {
    id: "clothing-pass-on",
    category: "clothing",
    indicator: "endOfUse",
    title: "Pass on what you don't wear",
    applies: (c) => c.inputs.endOfUse === "store" || c.inputs.endOfUse === "bin",
    observation: (c) => (c.inputs.endOfUse === "bin" ? "Clothes you stop wearing usually go in the bin." : "Clothes you don't wear tend to stay in storage."),
    why: "A garment worn by someone else is one less made new and one less thrown away.",
    how: ["Pick five items you haven't worn in a year", "Offer them to family, friends or house help first", "Donate good-condition items; cut worn cotton into cleaning cloths"],
    effort: "Low",
    cost: "Free",
    measure: "Update what happens to unused clothes at check-in.",
    simulate: (i) => ({ ...i, endOfUse: "donate" }),
    goal: (c) => scoreGoal(c, "clothing", "Raise your Clothing score by passing clothes on"),
  },
  {
    id: "clothing-secondhand",
    category: "clothing",
    indicator: "secondhand",
    title: "Look second-hand first",
    applies: (c) => n(c.inputs.clothesNew90) >= 3 && n(c.inputs.clothesSecondhand90) === 0,
    observation: () => "None of your recent clothing came second-hand.",
    why: "Second-hand and swapped clothing gives an existing garment more life instead of creating demand for a new one.",
    how: ["Borrow or swap occasion wear with friends", "Check resale apps or thrift markets before buying new", "Accept hand-me-downs in the family"],
    effort: "Medium",
    cost: "Free",
    measure: "Second-hand items in your weekly check-in.",
    simulate: (i) => ({ ...i, clothesSecondhand90: Math.max(1, Math.round(n(i.clothesNew90) / 3)), clothesNew90: Math.max(0, n(i.clothesNew90) - Math.max(1, Math.round(n(i.clothesNew90) / 3))) }),
  },
];

function fmt(x: number) {
  return Number.isInteger(x) ? String(x) : x.toFixed(1);
}

function scoreGoal(c: RecContext, cat: CategoryId, title: string): GoalTemplate | null {
  const s = c.result.categories[cat].score;
  if (s == null || s >= 95) return null;
  const target = Math.min(100, s + 5);
  return { title: `${title} (to ${target})`, metric: `${cat}Score` as GoalMetric, comparator: "gte", target, weeks: 2 };
}

const EFFORT_FACTOR: Record<Effort, number> = { Low: 1, Medium: 0.75, Higher: 0.5 };

export function recommend(c: RecContext): Recommendation[] {
  const base = c.result;
  const out: Recommendation[] = [];
  for (const t of TEMPLATES) {
    if (!t.applies(c)) continue;
    let scoreGain = 0;
    let categoryGain = 0;
    if (t.simulate) {
      const sim = calculateScore(t.simulate(c.inputs));
      scoreGain = Math.max(0, (sim.overall ?? 0) - (base.overall ?? 0));
      categoryGain = Math.max(0, (sim.categories[t.category].score ?? 0) - (base.categories[t.category].score ?? 0));
    }
    let priority = (categoryGain + 1) * EFFORT_FACTOR[t.effort];
    if (c.barriers.includes("cost") && t.cost !== "Free") priority *= 0.6;
    if (c.barriers.includes("convenience") && t.effort !== "Low") priority *= 0.7;
    if (!t.simulate) priority = 6; // "measure first" items sit near the top when they apply
    out.push({
      id: t.id,
      category: t.category,
      indicator: t.indicator,
      title: t.title,
      why: t.why,
      how: t.how,
      effort: t.effort,
      cost: t.cost,
      measure: t.measure,
      learnId: t.learnId,
      observation: t.observation(c),
      scoreGain,
      categoryGain,
      priority,
      goal: t.goal?.(c) ?? null,
      context: t.context?.(c) ?? null,
    });
  }
  return out.sort((a, b) => b.priority - a.priority || b.categoryGain - a.categoryGain);
}

/** Pick the top recommendations while keeping categories varied. */
export function topRecommendations(recs: Recommendation[], count = 3) {
  const picked: Recommendation[] = [];
  const cats = new Set<CategoryId>();
  for (const r of recs) {
    if (!cats.has(r.category) && picked.length < count) {
      picked.push(r);
      cats.add(r.category);
    }
  }
  for (const r of recs) if (!picked.includes(r) && picked.length < count) picked.push(r);
  return picked;
}

export function strongestHabit(result: ScoreResult, cat: CategoryId) {
  const scored = result.categories[cat].indicators.filter((i) => i.score != null);
  return scored.sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0] ?? null;
}

export function biggestOpportunity(result: ScoreResult, cat: CategoryId) {
  const scored = result.categories[cat].indicators.filter((i) => i.score != null && (i.score ?? 0) < 100);
  return scored.sort((a, b) => (100 - (b.score ?? 0)) * b.effectiveWeight - (100 - (a.score ?? 0)) * a.effectiveWeight)[0] ?? null;
}
