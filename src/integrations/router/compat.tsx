"use client";

import LinkNext from "next/link";
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from "next/navigation";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { forwardRef, useEffect, useMemo } from "react";

type ToValue = string | { pathname?: string; search?: string; hash?: string };

function toHref(to: ToValue): string {
  if (typeof to === "string") return to;
  const pathname = to.pathname || "";
  const search = to.search || "";
  const hash = to.hash || "";
  return `${pathname}${search}${hash}`;
}

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: ToValue;
  replace?: boolean;
  state?: unknown;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, children, ...props },
  ref,
) {
  return (
    <LinkNext ref={ref} href={toHref(to)} {...props}>
      {children}
    </LinkNext>
  );
});

export function useNavigate() {
  const router = useRouter();
  return (to: number | ToValue, options?: { replace?: boolean; state?: unknown }) => {
    if (typeof to === "number") {
      if (to < 0) router.back();
      return;
    }
    const href = toHref(to);
    if (options?.replace) {
      router.replace(href);
      return;
    }
    router.push(href);
  };
}

export function useLocation() {
  const pathname = usePathname();
  const searchParams = useNextSearchParams();
  const search = searchParams.toString();
  const hash = typeof window !== "undefined" ? window.location.hash : "";

  return useMemo(
    () => ({
      pathname,
      search: search ? `?${search}` : "",
      hash,
      state: null as unknown,
      key: pathname,
    }),
    [hash, pathname, search],
  );
}

type SetSearchParamsInit =
  | URLSearchParams
  | Record<string, string | string[]>
  | Array<[string, string]>
  | string;

function toURLSearchParams(init: SetSearchParamsInit): URLSearchParams {
  if (init instanceof URLSearchParams) return new URLSearchParams(init);
  if (typeof init === "string") return new URLSearchParams(init);
  if (Array.isArray(init)) return new URLSearchParams(init);

  const params = new URLSearchParams();
  Object.entries(init).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, v));
      return;
    }
    params.set(key, value);
  });
  return params;
}

export function useSearchParams(): [
  URLSearchParams,
  (nextInit: SetSearchParamsInit, options?: { replace?: boolean }) => void,
] {
  const router = useRouter();
  const pathname = usePathname();
  const current = useNextSearchParams();

  const params = useMemo(() => new URLSearchParams(current.toString()), [current]);

  const setParams = (nextInit: SetSearchParamsInit, options?: { replace?: boolean }) => {
    const next = toURLSearchParams(nextInit);
    const nextValue = next.toString();
    const href = nextValue ? `${pathname}?${nextValue}` : pathname;
    if (options?.replace) {
      router.replace(href);
      return;
    }
    router.push(href);
  };

  return [params, setParams];
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string>>() {
  return useNextParams<T>();
}

export function Navigate({ to, replace }: { to: ToValue; replace?: boolean; state?: unknown }) {
  const router = useRouter();
  const href = toHref(to);
  useEffect(() => {
    if (replace) {
      router.replace(href);
    } else {
      router.push(href);
    }
  }, [href, replace, router]);
  return null;
}

type NavLinkClassName = string | ((state: { isActive: boolean; isPending: boolean }) => string);
export type NavLinkProps = Omit<LinkProps, "className"> & {
  className?: NavLinkClassName;
};

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { to, className, ...props },
  ref,
) {
  const pathname = usePathname();
  const href = toHref(to);
  const current = pathname || "";
  const targetPathname = href.split("?")[0]?.split("#")[0] || href;
  const isActive = current === targetPathname;
  const computedClassName =
    typeof className === "function" ? className({ isActive, isPending: false }) : className;

  return <Link ref={ref} to={to} className={computedClassName} {...props} />;
});

export function Outlet() {
  return null;
}

export function BrowserRouter({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function Routes({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function Route({ children }: { children?: ReactNode; [key: string]: unknown }) {
  return <>{children || null}</>;
}
