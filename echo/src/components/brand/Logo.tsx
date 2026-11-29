import { cn } from "@/lib/cn";

/**
 * The ECHO mark: a veined leaf (the choice) at the centre of three ripple arcs that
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
};

/**
 * A leaf drawn in its own coordinates (tip at 0,-8, stalk at 0,9): two-tone
 * blade, midrib and paired side veins. Shared by the logo and the home page.
 */
export const LEAF = {
  left: "M0 -8.2 C -4.9 -5.4 -6.4 1.2 -0.2 7 L0 7 L0 -8.2 Z",
  right: "M0 -8.2 C 4.9 -5.4 6.4 1.2 0.2 7 L0 7 L0 -8.2 Z",
  outline: "M0 -8.2 C 4.9 -5.4 6.4 1.2 0 7 C -6.4 1.2 -4.9 -5.4 0 -8.2 Z",
  midrib: "M0 -7.4 C 0.25 -2 0.2 3 0 9.2",
  veins: [
    "M0.05 -4.6 Q 1.5 -5.3 2.7 -6.1",
    "M0.05 -4.6 Q -1.5 -5.3 -2.7 -6.1",
    "M0.1 -1.6 Q 2.2 -2.3 3.9 -3.6",
    "M0.1 -1.6 Q -2.2 -2.3 -3.9 -3.6",
    "M0.1 1.4 Q 2.3 0.8 4 -0.4",
    "M0.1 1.4 Q -2.3 0.8 -4 -0.4",
    "M0.05 4.1 Q 1.6 3.7 2.8 2.8",
    "M0.05 4.1 Q -1.6 3.7 -2.8 2.8",
  ],
};

export function Leaf({ dark = false, transform }: { dark?: boolean; transform?: string }) {
  const shade = dark ? "#9CC48F" : "#2F5E45";
  const light = dark ? "#C9E4BF" : "#4E8A5E";
  const vein = dark ? "#244B3B" : "#D9EBD2";
  return (
    <g transform={transform}>
      <path d={LEAF.left} fill={shade} />
      <path d={LEAF.right} fill={light} />
      <path d={LEAF.outline} fill="none" stroke={dark ? "#E3F0DD" : "#1E3F2F"} strokeWidth="0.35" strokeOpacity="0.6" />
      <path d={LEAF.midrib} fill="none" stroke={vein} strokeWidth="0.55" strokeLinecap="round" />
      {LEAF.veins.map((v) => (
        <path key={v} d={v} fill="none" stroke={vein} strokeWidth="0.38" strokeLinecap="round" strokeOpacity="0.9" />
      ))}
    </g>
  );
}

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
      <Leaf dark={variant === "dark"} transform="translate(24 24) rotate(35) scale(0.92)" />
    </svg>
  );
}

export function Wordmark({
  className,
  variant = "light",
  tagline = false,
  size = "md",
  plain = false,
}: {
  className?: string;
  variant?: "light" | "dark";
  tagline?: boolean;
  size?: "sm" | "md" | "lg";
  /** Without the full stops, as in the footer. */
  plain?: boolean;
}) {
  const text = variant === "light" ? "text-forest" : "text-ivory";
  const dot = variant === "light" ? "text-[#7FB26F]" : "text-sage";
  const sizes = { sm: ["h-7 w-7", "text-xl"], md: ["h-9 w-9", "text-2xl"], lg: ["h-14 w-14", "text-4xl"] }[size];
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <EchoMark className={sizes[0]} variant={variant} title="" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display font-semibold tracking-tight", sizes[1], text)}>
          ECHO{!plain && <span className={dot}>.</span>}
        </span>
        {tagline && (
          <span className={cn("mt-1 text-[0.68rem] font-medium italic tracking-wide", variant === "light" ? "text-ink-soft" : "text-ivory/75")}>
            Every Choice Has an Impact{plain ? "" : "."}
          </span>
        )}
      </span>
      <span className="sr-only">ECHO. Every Choice Has an Impact.</span>
    </span>
  );
}
