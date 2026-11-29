import { useSyncExternalStore } from "react";

/**
 * Hash router for the single-file build. claude.ai artifacts only pass a
 * plain #name, so each app path maps to one name.
 */
const MAP: [string, string][] = [
  ["/start?demo=1", "demo"],
  ["/log?tab=checkin", "log-checkin"],
  ["/impact", "impact"],
  ["/start", "start"],
  ["/assess", "assess"],
  ["/results", "results"],
  ["/log", "log"],
  ["/insights", "insights"],
  ["/actions", "actions"],
  ["/goals", "goals"],
  ["/rewards", "rewards"],
  ["/community", "community"],
  ["/explore", "explore"],
  ["/about", "about"],
  ["/methodology", "methodology"],
  ["/profile", "profile"],
  ["/account", "account"],
  ["/settings", "settings"],
];

export function pathToName(href: string): { name: string | null; anchor: string | null } {
  if (href.startsWith("#")) return { name: null, anchor: href.slice(1) };
  const [path, anchor = null] = href.split("#");
  if (path === "/" || path === "") return { name: "", anchor };
  const hit = MAP.find(([p]) => p === path) ?? MAP.find(([p]) => p === path.split("?")[0]);
  return { name: hit ? hit[1] : "", anchor };
}

export function nameToPath(name: string): string {
  return MAP.find(([, n]) => n === name)?.[0] ?? "/";
}

export const isRoute = (name: string) => name === "" || MAP.some(([, n]) => n === name);

let current = (() => {
  const h = typeof location !== "undefined" ? location.hash.slice(1) : "";
  return isRoute(h) ? h : "";
})();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function scrollToAnchor(anchor: string | null) {
  setTimeout(() => {
    const el = anchor ? document.getElementById(anchor) : null;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (!anchor) window.scrollTo({ top: 0 });
  }, 60);
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", () => {
    const h = location.hash.slice(1);
    if (isRoute(h)) {
      if (h !== current) {
        current = h;
        emit();
        scrollToAnchor(null);
      }
    } else if (h) {
      // An in-page anchor such as #india: stay on the current view.
      scrollToAnchor(h);
    }
  });
}

export function navigate(href: string) {
  const { name, anchor } = pathToName(href);
  if (name === null) return scrollToAnchor(anchor);
  if (name !== current) {
    current = name;
    try {
      location.hash = name;
    } catch {
      /* hash may be blocked; in-memory routing still works */
    }
    emit();
  }
  scrollToAnchor(anchor);
}

export function useRouteName() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => current,
    () => current,
  );
}
