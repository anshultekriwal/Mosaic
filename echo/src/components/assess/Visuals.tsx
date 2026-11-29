import type { PlasticItem } from "@/lib/scoring/types";

/** Names and guidance for each single-use item type. Each item counts in one place only. */
export const PLASTIC_ITEM_META: Record<PlasticItem, { label: string; hint: string }> = {
  waterBottles: { label: "Water bottles", hint: "Single-use water bottles only" },
  carryBags: { label: "Carry bags", hint: "Plastic bags from shops and vendors" },
  cupsPlates: { label: "Cups & plates", hint: "Disposable cups, plates and bowls" },
  foodPackaging: { label: "Takeaway & food packs", hint: "Delivery containers, food wrappers and packets" },
  beverages: { label: "Packaged drinks", hint: "Juice, soda, milk or other drink bottles, cartons, cans" },
  cutlery: { label: "Cutlery & straws", hint: "Disposable spoons, forks, straws, stirrers" },
};
