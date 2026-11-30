"use client";

import { createContext, use, type ReactNode } from "react";
import { siteHref, type SiteCtx, type SiteKey } from "@/lib/sites";

const Ctx = createContext<SiteCtx>({ root: null, current: null });

export function SiteProvider({ value, children }: { value: SiteCtx; children: ReactNode }) {
  return <Ctx value={value}>{children}</Ctx>;
}

/** Link-Helfer für Client Components */
export function useSiteHref() {
  const ctx = use(Ctx);
  return (site: SiteKey, path = "/") => siteHref(ctx, site, path);
}
