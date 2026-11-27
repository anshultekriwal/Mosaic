import type { AnchorHTMLAttributes, ReactNode } from "react";
import { navigate, pathToName } from "./router";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string; children?: ReactNode; scroll?: boolean; prefetch?: boolean };

export default function Link({ href, onClick, scroll: _s, prefetch: _p, ...rest }: Props) {
  void _s;
  void _p;
  const { name, anchor } = pathToName(href);
  const shown = name === null ? `#${anchor}` : `#${name || ""}`;
  return (
    <a
      {...rest}
      href={shown}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}
