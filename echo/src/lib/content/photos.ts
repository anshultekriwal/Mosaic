import food from "@/assets/photos/food.jpg";
import plastic from "@/assets/photos/plastic.jpg";
import textiles from "@/assets/photos/textiles.jpg";

/**
 * Real photographs used across ECHO. Put image files in src/assets/photos/,
 * import them here and fill in the matching key. Any key left empty falls
 * back to ECHO's illustration for that subject.
 *
 * Works with both builds: Next.js static imports give { src }, Vite gives a string.
 */
export type PhotoKey =
  | "hero-food"
  | "hero-plastic"
  | "hero-textiles"
  | "explore-food-1"
  | "explore-food-2"
  | "explore-plastic-1"
  | "explore-plastic-2"
  | "explore-textiles-1"
  | "explore-textiles-2";

export interface Photo {
  src: string | { src: string };
  alt: string;
  credit?: string;
}

const FOOD: Photo = {
  src: food,
  alt: "Two people sorting through a large open dump of mixed household waste, smoke rising and kites circling overhead.",
};
const PLASTIC: Photo = {
  src: plastic,
  alt: "Plastic bags and wrappers drifting underwater above a green seabed.",
};
const TEXTILES: Photo = {
  src: textiles,
  alt: "A young child sitting among heaps of discarded clothes and fabric while women sort sacks of textile waste.",
};

export const PHOTOS: Partial<Record<PhotoKey, Photo>> = {
  "hero-food": FOOD,
  "hero-plastic": PLASTIC,
  "hero-textiles": TEXTILES,
  "explore-food-1": FOOD,
  "explore-plastic-1": PLASTIC,
  "explore-textiles-1": TEXTILES,
};

export function photoSrc(p: Photo) {
  return typeof p.src === "string" ? p.src : p.src.src;
}
