"use client";

import React, { forwardRef, useCallback, useEffect, useMemo } from "react";
import NextLink from "next/link";
import {
  usePathname,
  useRouter,
  useParams as useNextParams,
  useSearchParams as useNextSearchParams,
} from "next/navigation";

export type To =
  | string
  | {
      pathname?: string;
      search?: string;
      hash?: string;
    };

function resolveTo(to: To): string {
  if (typeof to === "string") return to;
  const pathname = to.pathname ?? "";
  const search = to.search ? (to.search.startsWith("?") ? to.search : `?${to.search}`) : "";
  const hash = to.hash ? (to.hash.startsWith("#") ? to.hash : `#${to.hash}`) : "";
  return `${pathname}${search}${hash}` || "/";
}

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: To;
  replace?: boolean;
  state?: unknown;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, replace, state: _state, ...rest },
  ref,
) {
  return <NextLink ref={ref} href={resolveTo(to)} replace={replace} {...rest} />;
});

export interface NavLinkProps extends Omit<LinkProps, "className" | "children"> {
  end?: boolean;
  className?: string | ((props: { isActive: boolean; isPending: boolean }) => string);
  children?:
    | React.ReactNode
    | ((props: { isActive: boolean; isPending: boolean }) => React.ReactNode);
}

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { to, end = false, className, children, ...rest },
  ref,
) {
  const pathname = usePathname() || "/";
  const href = resolveTo(to);
  const targetPath = href.split("?")[0]?.split("#")[0] || "/";
  const isActive = end
    ? pathname === targetPath
    : targetPath === "/"
      ? pathname === "/"
      : pathname === targetPath || pathname.startsWith(`${targetPath}/`);

  const resolvedClassName =
    typeof className === "function" ? className({ isActive, isPending: false }) : className;
  const resolvedChildren =
    typeof children === "function" ? children({ isActive, isPending: false }) : children;

  return (
    <NextLink ref={ref} href={href} className={resolvedClassName} {...rest}>
      {resolvedChildren}
    </NextLink>
  );
});

export function useLocation() {
  const pathname = usePathname() || "/";
  const searchParams = useNextSearchParams();
  const searchStr = searchParams?.toString() ?? "";
  return useMemo(
    () => ({
      pathname,
      search: searchStr ? `?${searchStr}` : "",
      hash: typeof window !== "undefined" ? window.location.hash : "",
      state: null as unknown,
      key: pathname,
    }),
    [pathname, searchStr],
  );
}

export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (to: To | number, options?: { replace?: boolean; state?: unknown }) => {
      if (typeof to === "number") {
        if (to === -1) router.back();
        else if (typeof window !== "undefined") window.history.go(to);
        return;
      }
      const href = resolveTo(to);
      if (options?.replace) {
        router.replace(href);
      } else {
        router.push(href);
      }
    },
    [router],
  );
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  const params = useNextParams();
  return (params ?? {}) as T;
}

type SearchParamsInit =
  | URLSearchParams
  | string
  | Record<string, string | string[]>
  | Array<[string, string]>;

export function useSearchParams(): [
  URLSearchParams,
  (
    nextInit: SearchParamsInit | ((prev: URLSearchParams) => SearchParamsInit),
    options?: { replace?: boolean },
  ) => void,
] {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const nextParams = useNextSearchParams();

  const current = useMemo(
    () => new URLSearchParams(nextParams?.toString() ?? ""),
    [nextParams],
  );

  const setSearchParams = useCallback(
    (
      nextInit: SearchParamsInit | ((prev: URLSearchParams) => SearchParamsInit),
      options?: { replace?: boolean },
    ) => {
      const resolved = typeof nextInit === "function" ? nextInit(new URLSearchParams(current)) : nextInit;
      const params =
        resolved instanceof URLSearchParams
          ? resolved
          : typeof resolved === "string"
            ? new URLSearchParams(resolved)
            : Array.isArray(resolved)
              ? new URLSearchParams(resolved)
              : (() => {
                  const p = new URLSearchParams();
                  for (const [k, v] of Object.entries(resolved)) {
                    if (Array.isArray(v)) v.forEach((item) => p.append(k, item));
                    else p.set(k, v);
                  }
                  return p;
                })();
      const qs = params.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      if (options?.replace) router.replace(url);
      else router.push(url);
    },
    [current, pathname, router],
  );

  return [current, setSearchParams];
}

export function Navigate({ to, replace = true }: { to: To; replace?: boolean }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace });
  }, [navigate, to, replace]);
  return null;
}

export function BrowserRouter({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function MemoryRouter({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
