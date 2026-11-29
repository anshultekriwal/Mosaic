"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Minus, Plus, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "light" | "outline-light";
const VARIANTS: Record<Variant, string> = {
  primary: "bg-sage text-moss hover:bg-[#A5CD99] shadow-soft ring-1 ring-[#9CC48F]",
  secondary: "bg-paper text-forest ring-1 ring-line hover:ring-forest/40 hover:bg-white",
  ghost: "text-forest hover:bg-forest/5",
  light: "bg-ivory text-moss hover:bg-white shadow-soft",
  "outline-light": "text-ivory ring-1 ring-ivory/50 hover:bg-ivory/10",
};
const SIZES = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-[0.95rem]", lg: "h-13 px-7 text-base" };

export function buttonClass(variant: Variant = "primary", size: keyof typeof SIZES = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none select-none whitespace-nowrap",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({ variant, size, className, ...p }: ComponentProps<"button"> & { variant?: Variant; size?: keyof typeof SIZES }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...p} />;
}

export function LinkButton({ variant, size, className, ...p }: ComponentProps<typeof Link> & { variant?: Variant; size?: keyof typeof SIZES }) {
  return <Link className={buttonClass(variant, size, className)} {...p} />;
}

export function Card({ className, ...p }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl bg-paper ring-1 ring-line/70 shadow-soft", className)} {...p} />;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-xs font-semibold uppercase tracking-[0.14em] text-ink-mute", className)}>{children}</p>;
}

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow?: string; title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow className="mb-2">{eyebrow}</Eyebrow>}
        <h1 className="font-display text-3xl font-semibold text-ink md:text-[2.6rem] md:leading-[1.1]">{title}</h1>
        {children && <div className="mt-3 text-ink-soft md:text-lg">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", className ?? "bg-sand text-ink-soft")}>{children}</span>;
}

export function ProgressBar({ value, max = 100, className, color = "bg-forest", label }: { value: number; max?: number; className?: string; color?: string; label: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)} className={cn("h-2 w-full overflow-hidden rounded-full bg-sand", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="font-medium text-ink">
          {label}
        </label>
        {description && <div className="mt-0.5 text-sm text-ink-soft">{description}</div>}
      </div>
      <button
        id={id}
        role="switch"
        type="button"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-[#5E8D52]" : "bg-[#cfc9b9]")}
      >
        <span className={cn("absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
      </button>
    </div>
  );
}

/** Stepper with an animated number. `null` shows a dash ("Not sure"). */
export function Counter({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  label,
  unit,
  size = "md",
}: {
  value: number | null;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  unit?: string;
  size?: "sm" | "md" | "lg";
}) {
  const v = value ?? min;
  const big = size === "lg";
  return (
    <div className="inline-flex items-center gap-2" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value != null && v <= min}
        onClick={() => onChange(Math.max(min, (value == null ? min + step : v) - step))}
        className={cn("grid place-items-center rounded-full bg-sand text-forest transition hover:bg-sage-soft disabled:opacity-30", big ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-10 w-10")}
      >
        <Minus className="h-4 w-4" />
      </button>
      <output aria-live="polite" className={cn("tabular min-w-[3ch] text-center font-display font-semibold text-ink", big ? "text-5xl" : size === "sm" ? "text-lg" : "text-2xl")}>
        <AnimatedNumber value={value} />
        {unit && <span className="ml-1 font-sans text-sm font-medium text-ink-mute">{unit}</span>}
      </output>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={v >= max}
        onClick={() => onChange(Math.min(max, value == null ? min + step : v + step))}
        className={cn("grid place-items-center rounded-full bg-sage text-moss transition hover:bg-[#A5CD99] disabled:opacity-30", big ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-10 w-10")}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AnimatedNumber({ value, duration = 500, decimals = 0 }: { value: number | null; duration?: number; decimals?: number }) {
  const [shown, setShown] = useState(value ?? 0);
  const from = useRef(value ?? 0);
  useEffect(() => {
    if (value == null) return;
    const start = performance.now();
    const a = from.current;
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      from.current = value;
      const id = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      setShown(a + (value - a) * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  if (value == null) return <>–</>;
  return <>{shown.toFixed(decimals)}</>;
}

/** Large selectable answer card used across the questionnaire. */
export function OptionCard({
  selected,
  onClick,
  title,
  description,
  icon,
  role = "radio",
  className,
}: {
  selected: boolean;
  onClick: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  role?: "radio" | "checkbox";
  className?: string;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 transition-all duration-200",
        selected ? "bg-sage-soft text-ink ring-2 ring-[#7FB26F] shadow-soft" : "bg-paper text-ink ring-line hover:-translate-y-0.5 hover:ring-forest/40 hover:shadow-soft",
        className,
      )}
    >
      {icon && <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", selected ? "bg-sage" : "bg-sand")}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {description && <span className="mt-0.5 block text-sm text-ink-soft">{description}</span>}
      </span>
      <span aria-hidden className={cn("h-5 w-5 shrink-0 rounded-full ring-2 transition", selected ? "bg-[#5E8D52] ring-[#5E8D52]" : "ring-line")} />
    </button>
  );
}

/** Compact chip-style single select. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  size = "md",
}: {
  value: T | null | undefined;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full font-medium ring-1 transition",
            size === "sm" ? "px-3 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
            value === o.value ? "bg-sage text-moss ring-[#7FB26F] font-semibold" : "bg-paper text-ink-soft ring-line hover:ring-forest/40",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Disclosure({ summary, children, defaultOpen = false, className }: { summary: ReactNode; children: ReactNode; defaultOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={className}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 text-left font-semibold text-ink">
        {summary}
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      <div id={id} hidden={!open} className="pt-3">
        {children}
      </div>
    </div>
  );
}

/** Animated circular score. `color` is the stroke; track is sand. */
export function ScoreRing({
  score,
  size = 200,
  stroke = 14,
  color = "#244B3B",
  label,
  sublabel,
  animate = true,
  dark = false,
}: {
  score: number | null;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  sublabel?: ReactNode;
  animate?: boolean;
  dark?: boolean;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(animate ? 0 : (score ?? 0));
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score ?? 0));
    return () => cancelAnimationFrame(id);
  }, [score]);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? "rgb(248 246 239 / 0.14)" : "#EFEADC"} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (score == null ? 0 : shown) / 100)}
          style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center" role="img" aria-label={label ? `${label}: ${score ?? "not available"} out of 100` : undefined}>
        <div>
          <div className={cn("font-display font-semibold leading-none tabular", dark ? "text-ivory" : "text-ink")} style={{ fontSize: size * 0.3 }}>
            {score == null ? "–" : <AnimatedNumber value={score} duration={animate ? 1600 : 0} />}
          </div>
          {sublabel && <div className={cn("mt-1 text-xs font-medium", dark ? "text-ivory/70" : "text-ink-mute")}>{sublabel}</div>}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper/60 px-6 py-10 text-center">
      {icon && <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-sand text-forest">{icon}</div>}
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{children}</div>}
      {action && <div className="mt-5 flex justify-center gap-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-sand/70", className)} aria-hidden />;
}

export function LoadingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10" aria-busy="true" aria-label="Loading">
      <Skeleton className="mb-4 h-10 w-64" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}

export function Delta({ value, suffix = "", invert = false }: { value: number | null; suffix?: string; invert?: boolean }) {
  if (value == null) return null;
  const good = invert ? value < 0 : value > 0;
  const zero = value === 0;
  return (
    <span className={cn("inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular", zero ? "bg-sand text-ink-soft" : good ? "bg-sage-soft text-[#2B5A3C]" : "bg-terracotta-soft text-[#8A3F20]")}>
      {zero ? "No change" : `${value > 0 ? "▲ +" : "▼ "}${value}${suffix}`}
    </span>
  );
}
