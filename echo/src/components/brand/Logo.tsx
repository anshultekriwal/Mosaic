import { cn } from "@/lib/cn";

/**
 * The ECHO mark: a seed (the choice) at the centre of three ripple arcs that
 * widen and open to the right, so the ripples read as an expanding "E".
 * The innermost arc carries the accent colour: the first ripple of a choice.
 */
function arc(r: number, gapDeg: number) {
  const a = (gapDeg / 2) * (Math.PI / 180);
  const x1 = 24 + r * Math.cos(a);
  const y1 = 24 - r * Math.sin(a);
  const x2 = 24 + r * Math.cos(a);
  const y2 = 24 + r * Math.sin(a);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 1 0 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export const MARK_PATHS = {
  inner: arc(10, 70),
  middle: arc(15.5, 56),
  outer: arc(21, 44),
  seed: "M24 18.2c3.3 2.3 4.4 6.3 0 11.6-4.4-5.3-3.3-9.3 0-11.6Z",
};

export function EchoMark({
  className,
  variant = "light",
  title = "ECHO",
}: {
  className?: string;
  variant?: "light" | "dark";
  title?: string;
}) {
  const ink = variant === "light" ? "#244B3B" : "#F8F6EF";
  const accent = variant === "light" ? "#7FB26F" : "#B9D9AF";
  return (
    <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} role="img" aria-label={title}>
      <path d={MARK_PATHS.outer} fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d={MARK_PATHS.middle} fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      <path d={MARK_PATHS.inner} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      <path d={MARK_PATHS.seed} fill={ink} transform="rotate(35 24 24)" />
    </svg>
  );
}

export function Wordmark({
  className,
  variant = "light",
  tagline = false,
  size = "md",
}: {
  className?: string;
  variant?: "light" | "dark";
  tagline?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const text = variant === "light" ? "text-forest" : "text-ivory";
  const dot = variant === "light" ? "text-[#7FB26F]" : "text-sage";
  const sizes = { sm: ["h-7 w-7", "text-xl"], md: ["h-9 w-9", "text-2xl"], lg: ["h-14 w-14", "text-4xl"] }[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <EchoMark className={sizes[0]} variant={variant} title="" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display font-semibold tracking-tight", sizes[1], text)}>
          ECHO<span className={dot}>.</span>
        </span>
        {tagline && (
          <span className={cn("mt-1 text-[0.68rem] font-medium italic tracking-wide", variant === "light" ? "text-ink-soft" : "text-ivory/75")}>
            Every Choice Has an Impact.
          </span>
        )}
      </span>
      <span className="sr-only">ECHO. Every Choice Has an Impact.</span>
    </span>
  );
}
