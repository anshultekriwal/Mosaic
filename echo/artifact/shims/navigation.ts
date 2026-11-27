import { navigate, nameToPath, useRouteName } from "./router";

export function usePathname() {
  return nameToPath(useRouteName()).split("?")[0];
}

export function useSearchParams() {
  const path = nameToPath(useRouteName());
  return new URLSearchParams(path.split("?")[1] ?? "");
}

const router = {
  push: (href: string) => navigate(href),
  replace: (href: string) => navigate(href),
  back: () => history.back(),
  refresh: () => {},
  prefetch: () => {},
};

export function useRouter() {
  return router;
}
