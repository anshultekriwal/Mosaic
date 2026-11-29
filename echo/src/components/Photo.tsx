import type { ReactNode } from "react";
import { PHOTOS, photoSrc, type PhotoKey } from "@/lib/content/photos";
import { cn } from "@/lib/cn";

/** A photograph if one is registered for this key, otherwise the fallback illustration. */
export function PhotoOr({ k, fallback, className, priority = false }: { k: PhotoKey; fallback: ReactNode; className?: string; priority?: boolean }) {
  const p = PHOTOS[k];
  if (!p) return <div className={cn("h-full w-full", className)}>{fallback}</div>;
  return (
    <figure className={cn("relative h-full w-full", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photoSrc(p)} alt={p.alt} loading={priority ? "eager" : "lazy"} className="h-full w-full object-cover" />
      {p.credit && <figcaption className="absolute bottom-1.5 right-2 rounded bg-black/40 px-1.5 py-0.5 text-[0.65rem] text-white/85">{p.credit}</figcaption>}
    </figure>
  );
}
