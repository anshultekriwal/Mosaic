import { Shirt, UtensilsCrossed, Milk, type LucideIcon } from "lucide-react";
import type { CategoryId } from "./scoring/types";

export const CATEGORY_META: Record<
  CategoryId,
  { label: string; impactLabel: string; icon: LucideIcon; bg: string; soft: string; text: string; chart: string; ring: string; blurb: string }
> = {
  food: {
    label: "Food",
    impactLabel: "Food Impact",
    icon: UtensilsCrossed,
    bg: "bg-terracotta",
    soft: "bg-terracotta-soft",
    text: "text-[#9A4A28]",
    chart: "#B85A33",
    ring: "#DB8B67",
    blurb: "What you waste, how leftovers are used, and how meals are planned.",
  },
  plastic: {
    label: "Plastic",
    impactLabel: "Plastic Impact",
    icon: Milk,
    bg: "bg-sky",
    soft: "bg-sky-soft",
    text: "text-[#0F5A8E]",
    chart: "#1266A0",
    ring: "#8EB7C2",
    blurb: "Single-use items, reusables you actually use, and how plastic is disposed of.",
  },
  clothing: {
    label: "Clothing",
    impactLabel: "Clothing Impact",
    icon: Shirt,
    bg: "bg-lavender",
    soft: "bg-lavender-soft",
    text: "text-[#7E4482]",
    chart: "#B572B8",
    ring: "#D6B6D9",
    blurb: "New garments over 90 days, repair and rewear, and what happens at end of use.",
  },
};

export const CATEGORIES: CategoryId[] = ["food", "plastic", "clothing"];
