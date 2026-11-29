import { perPersonFoodWaste, plasticTotal } from "./scoring/engine";
import { PLASTIC_ITEMS, type CategoryId, type PlasticItem } from "./scoring/types";
import { weekLabel } from "./periods";
import type { ScoreRecord } from "./state/types";

/**
 * Plain-language takeaways computed from the person's own records, so every
 * sentence on the Insights and Overview pages is backed by their data.
 */

const pctDrop = (a: number | null, b: number | null) => (a != null && b != null && a > 0 ? Math.round(((a - b) / a) * 100) : null);

export interface Glance {
  key: string;
  value: string;
  label: string;
  detail: string;
  tone: "good" | "neutral" | "watch";
}

export const CAT_NAME: Record<CategoryId, string> = { food: "Food", plastic: "Plastic", clothing: "Clothing" };

export function lowestCategory(r: ScoreRecord): CategoryId | null {
  const cats = (["food", "plastic", "clothing"] as CategoryId[]).filter((c) => r.result.categories[c].score != null);
  if (!cats.length) return null;
  return cats.sort((a, b) => (r.result.categories[a].score ?? 0) - (r.result.categories[b].score ?? 0))[0];
}

export function highestCategory(r: ScoreRecord): CategoryId | null {
  const cats = (["food", "plastic", "clothing"] as CategoryId[]).filter((c) => r.result.categories[c].score != null);
  if (!cats.length) return null;
  return cats.sort((a, b) => (r.result.categories[b].score ?? 0) - (r.result.categories[a].score ?? 0))[0];
}

export function glance(series: ScoreRecord[]): Glance[] {
  const first = series[0];
  const last = series[series.length - 1];
  if (!first || !last) return [];
  const out: Glance[] = [];
  const since = weekLabel(first.week, { short: true });
  const one = series.length < 2;

  if (first.result.overall != null && last.result.overall != null) {
    const d = last.result.overall - first.result.overall;
    out.push({
      key: "overall",
      value: one ? String(last.result.overall) : `${d >= 0 ? "+" : ""}${d}`,
      label: one ? "Your starting ECHO Score" : "ECHO Score change",
      detail: one ? "Check in weekly to see it change" : `${first.result.overall} to ${last.result.overall} since ${since}`,
      tone: one ? "neutral" : d > 0 ? "good" : d < 0 ? "watch" : "neutral",
    });
  }
  const fa = perPersonFoodWaste(first.inputs);
  const fb = perPersonFoodWaste(last.inputs);
  const fd = pctDrop(fa, fb);
  if (fb != null) {
    out.push({
      key: "food",
      value: !one && fd != null ? `${Math.abs(fd)}%` : `${Math.round(fb)} g`,
      label: !one && fd != null ? (fd >= 0 ? "Less food waste" : "More food waste") : "Food waste per person",
      detail: !one && fa != null ? `${Math.round(fa)} g to ${Math.round(fb)} g per person per week` : "Grams per person per week",
      tone: !one && fd != null ? (fd > 0 ? "good" : fd < 0 ? "watch" : "neutral") : "neutral",
    });
  }
  const pa = plasticTotal(first.inputs.plastic).total;
  const pb = plasticTotal(last.inputs.plastic).total;
  const pd = pctDrop(pa, pb);
  if (pb != null) {
    out.push({
      key: "plastic",
      value: !one && pd != null ? `${Math.abs(pd)}%` : String(pb),
      label: !one && pd != null ? (pd >= 0 ? "Fewer single-use plastic items" : "More single-use plastic items") : "Single-use items per week",
      detail: !one && pa != null ? `${pa} to ${pb} items per week` : "Items per week",
      tone: !one && pd != null ? (pd > 0 ? "good" : pd < 0 ? "watch" : "neutral") : "neutral",
    });
  }
  const low = lowestCategory(last);
  if (low) {
    out.push({
      key: "lowest",
      value: String(last.result.categories[low].score),
      label: `${CAT_NAME[low]} category score`,
      detail: "Your area with the most room to improve",
      tone: "neutral",
    });
  }
  return out;
}

const valid = (xs: (number | null)[]) => xs.filter((x): x is number => x != null);

function trendWord(vals: number[], lowerIsBetter: boolean) {
  if (vals.length < 2) return null;
  const a = vals[0];
  const b = vals[vals.length - 1];
  const rel = a === 0 ? (b === 0 ? 0 : 1) : (b - a) / a;
  if (Math.abs(rel) < 0.05) return "steady";
  const down = b < a;
  if (Math.abs(rel) > 0.4) return down ? (lowerIsBetter ? "fallen considerably" : "dropped considerably") : lowerIsBetter ? "risen considerably" : "improved considerably";
  return down ? (lowerIsBetter ? "decreased" : "slipped") : lowerIsBetter ? "increased" : "improved";
}

/** One sentence per chart, interpreting the trend in the person's own data. */
export function interpretations(series: ScoreRecord[]) {
  const last = series[series.length - 1];
  const overall = valid(series.map((r) => r.result.overall));
  const food = valid(series.map((r) => perPersonFoodWaste(r.inputs)));
  const plastic = valid(series.map((r) => plasticTotal(r.inputs.plastic).total));
  const clothes = valid(series.map((r) => r.inputs.clothesNew90));
  const few = "Your trend appears after your first weekly check-ins.";

  const ow = trendWord(overall, false);
  const fw = trendWord(food, true);
  const pw = trendWord(plastic, true);
  const cw = trendWord(clothes, true);

  // Which plastic items fell the most?
  let itemsNote = "";
  if (series.length >= 2) {
    const firstP = series[0].inputs.plastic;
    const lastP = last.inputs.plastic;
    const drops = PLASTIC_ITEMS.map((k) => ({ k, d: (firstP[k] ?? 0) - (lastP[k] ?? 0) }))
      .filter((x) => x.d > 0)
      .sort((a, b) => b.d - a.d)
      .slice(0, 2);
    const NAME: Record<PlasticItem, string> = { waterBottles: "water bottles", carryBags: "carry bags", cupsPlates: "cups and plates", foodPackaging: "takeaway packaging", beverages: "packaged drinks", cutlery: "cutlery" };
    if (drops.length) itemsNote = `, particularly ${drops.map((x) => NAME[x.k]).join(" and ")}`;
  }

  const hi = last ? highestCategory(last) : null;
  const lo = last ? lowestCategory(last) : null;

  return {
    overall:
      overall.length < 2 ? few : ow === "steady" ? "Your score has held steady across your check-ins." : ow?.startsWith("improved") ? "Your score has steadily improved, suggesting more conscious everyday habits." : "Your score has dipped recently. Small, consistent changes will bring it back.",
    categories: hi && lo && hi !== lo ? `${CAT_NAME[hi]} is currently your strongest category, while ${CAT_NAME[lo].toLowerCase()} has the most room for improvement.` : "Your categories are currently scoring about the same.",
    food:
      food.length < 2 ? few : fw === "steady" ? "The amount of food discarded each week has stayed about the same." : fw?.includes("fallen") || fw === "decreased" ? `The amount of food discarded each week has ${fw === "decreased" ? "decreased" : "decreased considerably"}.` : "The amount of food discarded each week has gone up recently.",
    plastic:
      plastic.length < 2 ? few : pw === "steady" ? "Your use of disposable plastic items has stayed about the same." : pw?.includes("fallen") || pw === "decreased" ? `Your use of disposable plastic items has fallen${itemsNote}.` : "Your use of disposable plastic items has risen recently.",
    clothing:
      clothes.length < 2 ? few : cw === "steady" ? "Your 90-day clothing total has stayed about the same." : cw?.includes("fallen") || cw === "decreased" ? "You are purchasing fewer new garments, suggesting a shift towards more mindful clothing consumption." : "You've bought more new garments recently than before.",
  };
}

/** One actionable line per category, keyed to its weakest indicator. */
export function categoryAdvice(r: ScoreRecord): Record<CategoryId, string> {
  const pick = (c: CategoryId) => {
    const s = r.result.categories[c].score;
    if (s == null) return "Answer the remaining questions to score this category.";
    if (c === "food") return s >= 80 ? "You're doing well at reducing food waste. Keep making use of leftovers." : "Plan meals and keep a 'use first' shelf to waste less.";
    if (c === "plastic") return s >= 80 ? "Your single-use plastic is low. Keep reusables with you." : "Your use of single-use plastic can come down. Look at packaging and takeaway habits next.";
    return s >= 80 ? "Your clothing habits are strong. Keep repairing and passing clothes on." : "Consider repairing, rewearing and buying second-hand before purchasing something new.";
  };
  return { food: pick("food"), plastic: pick("plastic"), clothing: pick("clothing") };
}
