"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BarChart3, Compass, Home, Leaf, Menu, PenLine, X, Users, Award, Info, User, Target, BookOpen, FlaskConical } from "lucide-react";
import { Wordmark } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";
import { actions, useEcho } from "@/lib/state/store";

export const PRIMARY = [
  { href: "/impact", label: "My Impact" },
  { href: "/log", label: "Log" },
  { href: "/insights", label: "Insights" },
  { href: "/actions", label: "Take Action" },
  { href: "/explore", label: "Explore India" },
];

export const SECONDARY = [
  { href: "/goals", label: "My Goals", icon: Target },
  { href: "/community", label: "Community", icon: Users },
  { href: "/rewards", label: "Rewards", icon: Award },
  { href: "/about", label: "About", icon: Info },
  { href: "/methodology", label: "Methodology", icon: BookOpen },
  { href: "/profile", label: "Profile & settings", icon: User },
];

const MOBILE = [
  { href: "/impact", label: "Home", icon: Home },
  { href: "/log", label: "Log", icon: PenLine },
  { href: "/insights", label: "Insights", icon: BarChart3 },
  { href: "/actions", label: "Actions", icon: Leaf },
  { href: "/explore", label: "Explore", icon: Compass },
];

const active = (path: string, href: string) => path === href || path.startsWith(href + "/");

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!overlay) return;
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [overlay]);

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

  const dark = overlay && !scrolled;

  return (
    <header
      className={cn(
        "z-40 transition-colors duration-300",
        overlay ? "fixed inset-x-0 top-0" : "sticky top-0",
        dark ? "bg-transparent" : "border-b border-line/70 bg-ivory/90 backdrop-blur-md",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-6">
        <Link href="/" aria-label="ECHO home" onClick={() => setOpen(false)}>
          <Wordmark size="sm" variant={dark ? "dark" : "light"} />
        </Link>
        <nav aria-label="Primary" className="hidden flex-1 items-center gap-1 lg:flex">
          {PRIMARY.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active(path, l.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-semibold transition",
                dark ? "text-ivory/85 hover:bg-ivory/10 hover:text-ivory" : "text-ink-soft hover:bg-forest/5 hover:text-forest",
                active(path, l.href) && (dark ? "bg-ivory/15 text-ivory" : "bg-forest/8 text-forest"),
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2" ref={menuRef}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="more-menu"
            aria-label="More pages"
            onClick={() => setOpen((o) => !o)}
            className={cn("grid h-10 w-10 place-items-center rounded-full transition", dark ? "text-ivory hover:bg-ivory/10" : "text-forest hover:bg-forest/5")}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          {open && (
            <div id="more-menu" className="absolute right-4 top-16 w-72 animate-rise rounded-2xl bg-paper p-2 text-ink shadow-lift ring-1 ring-line md:right-6">
              <nav aria-label="Secondary" className="flex flex-col">
                <div className="lg:hidden">
                  {PRIMARY.map((l) => (
                    <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 font-medium hover:bg-sand">
                      {l.label}
                    </Link>
                  ))}
                  <div className="my-1 h-px bg-line" />
                </div>
                {SECONDARY.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active(path, href) ? "page" : undefined}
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
    </header>
  );
}

export function MobileNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {MOBILE.map(({ href, label, icon: Icon }) => {
          const on = active(path, href);
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined} className={cn("flex flex-col items-center gap-1 py-2.5 text-[0.7rem] font-semibold transition", on ? "text-forest" : "text-ink-mute")}>
                <span className={cn("grid h-8 w-12 place-items-center rounded-full transition", on && "bg-sage-soft")}>
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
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
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-6">
        <div>
          <Wordmark variant="dark" tagline />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            A personal consumption and waste tracker for food, plastic and clothing. An academic prototype for <em>Art and Ecology in the Wake of Climate Change</em>.
          </p>
        </div>
        <FooterCol title="Track" links={[["My Impact", "/impact"], ["Log", "/log"], ["Insights", "/insights"], ["Take Action", "/actions"]]} />
        <FooterCol title="Learn" links={[["Explore India", "/explore"], ["Methodology", "/methodology"], ["About ECHO", "/about"]]} />
        <FooterCol title="You" links={[["Goals", "/goals"], ["Rewards", "/rewards"], ["Community", "/community"], ["Profile & data", "/profile"]]} />
      </div>
      <div className="border-t border-ivory/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-ivory/60 md:px-6">
          ECHO Scores are an experimental, provisional measure of reported habits, not a validated environmental footprint. National figures are reported annual totals from the cited sources, not live data.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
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
