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

export const PHOTOS: Partial<Record<PhotoKey, Photo>> = {};

export function photoSrc(p: Photo) {
  return typeof p.src === "string" ? p.src : p.src.src;
}
