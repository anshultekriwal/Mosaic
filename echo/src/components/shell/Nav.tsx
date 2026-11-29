"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, User, Settings, FlaskConical } from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";
import { actions, useEcho } from "@/lib/state/store";

/** Pages that live inside the My ECHO Score area. */
export const SCORE_TABS = [
  { href: "/impact", label: "Overview" },
  { href: "/log", label: "Log" },
  { href: "/insights", label: "Insights" },
  { href: "/actions", label: "Take Action" },
  { href: "/goals", label: "My Goals" },
  { href: "/rewards", label: "Rewards" },
];
const SCORE_PATHS = [...SCORE_TABS.map((t) => t.href), "/results", "/assess", "/start"];

export const PRIMARY = [
  { href: "/about", label: "About Us", match: ["/about"] },
  { href: "/impact", label: "My ECHO Score", match: SCORE_PATHS },
  { href: "/community", label: "Community", match: ["/community"] },
  { href: "/explore", label: "Explore India", match: ["/explore"] },
  { href: "/methodology", label: "Methodology", match: ["/methodology"] },
];

const MENU = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

const isOn = (path: string, match: string[]) => match.some((m) => path === m || path.startsWith(m + "/"));

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  void overlay;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/95 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-6">
        <Link href="/" aria-label="ECHO home" onClick={() => setOpen(false)}>
          <Wordmark size="sm" />
        </Link>
        <nav aria-label="Primary" className="hidden flex-1 items-center gap-1 lg:flex">
          {PRIMARY.map((l) => (
            <TabLink key={l.href} href={l.href} label={l.label} on={isOn(path, l.match)} />
          ))}
        </nav>
        <div className="relative ml-auto" ref={menuRef}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="account-menu"
            aria-label="Profile and settings"
            onClick={() => setOpen((o) => !o)}
            className="grid h-10 w-10 place-items-center rounded-full text-forest transition hover:bg-forest/5"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          {open && (
            <div id="account-menu" className="absolute right-0 top-12 w-56 animate-rise rounded-2xl bg-paper p-2 text-ink shadow-lift ring-1 ring-line">
              <nav aria-label="Account" className="flex flex-col">
                {MENU.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={path === href ? "page" : undefined}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium hover:bg-sand aria-[current=page]:bg-sage-soft"
                  >
                    <Icon className="h-4 w-4 text-forest" aria-hidden />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          )}
        </div>
      </div>
      {/* Small screens: the same tabs, scrolling sideways. */}
      <nav aria-label="Primary" className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden [scrollbar-width:none]">
        {PRIMARY.map((l) => (
          <TabLink key={l.href} href={l.href} label={l.label} on={isOn(path, l.match)} small />
        ))}
      </nav>
    </header>
  );
}

function TabLink({ href, label, on, small }: { href: string; label: string; on: boolean; small?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={cn(
        "shrink-0 rounded-full font-semibold transition",
        small ? "px-3 py-1.5 text-[0.82rem]" : "px-3.5 py-2 text-sm",
        on ? "bg-sage text-moss" : "text-ink-soft hover:bg-forest/5 hover:text-forest",
      )}
    >
      {label}
    </Link>
  );
}

/** Side tabs for the My ECHO Score area (a sideways scroller on small screens). */
export function ScoreTabs() {
  const path = usePathname();
  return (
    <nav aria-label="My ECHO Score" className="lg:sticky lg:top-24">
      <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-mute lg:block">My ECHO Score</p>
      <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible [scrollbar-width:none]">
        {SCORE_TABS.map((t) => {
          const on = path === t.href;
          return (
            <li key={t.href} className="shrink-0">
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                  on ? "bg-sage text-moss" : "text-ink-soft hover:bg-sand hover:text-ink",
                )}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ScoreShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-2 px-4 pt-4 md:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8 lg:pt-10">
      <aside className="min-w-0">
        <ScoreTabs />
      </aside>
      <div className="min-w-0 [&>div]:!mx-0 [&>div]:!max-w-none [&>div]:!px-0 [&>div]:!pt-2">{children}</div>
    </div>
  );
}

export function DemoBanner() {
  const { state } = useEcho();
  const router = useRouter();
  if (state?.mode !== "demo") return null;
  return (
    <div className="bg-moss text-ivory" role="status">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center text-sm">
        <span className="inline-flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-sage" aria-hidden />
          <strong className="font-semibold">Demo mode.</strong> You&apos;re exploring a fictional person&apos;s data. Nothing here is real.
        </span>
        <button
          type="button"
          onClick={() => {
            actions.exitDemo();
            router.push("/start");
          }}
          className="rounded-full bg-ivory/15 px-3 py-0.5 font-semibold underline-offset-2 hover:bg-ivory/25"
        >
          Exit demo
        </button>
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-moss text-ivory/80">
      <div className="mx-auto max-w-5xl px-4 py-14 text-center md:px-6">
        <div className="flex flex-col items-center">
          <Wordmark variant="dark" tagline />
          <p className="mt-4 max-w-md text-sm leading-relaxed">
            A personal consumption and waste tracker for food, plastic and clothing. An academic prototype for <em>Art and Ecology in the Wake of Climate Change</em>.
          </p>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          <FooterCol title="My ECHO Score" links={SCORE_TABS.map((t) => [t.label, t.href])} />
          <FooterCol title="Learn" links={[["About Us", "/about"], ["Explore India", "/explore"], ["Methodology", "/methodology"], ["Community", "/community"]]} />
          <FooterCol title="You" links={[["Profile", "/profile"], ["Settings", "/settings"]]} />
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <p className="mx-auto max-w-5xl px-4 py-5 text-center text-xs text-ivory/60 md:px-6">
          ECHO Scores are an experimental, provisional measure of reported habits, not a validated environmental footprint. National figures are reported annual totals from the cited sources, not live data.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-sage">{title}</h2>
      <ul className="space-y-2 text-sm">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="hover:text-ivory">
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
