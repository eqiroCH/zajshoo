/**
 * Mehrere Websites in einer App:
 *   zajshoo.ch        → Dachseite  (Route: /)
 *   coach.zajshoo.ch  → Coaching   (Route: /coach/…)
 *   shop.zajshoo.ch   → später     (Route: /shop/…)
 *
 * Ohne eigene Domain (NEXT_PUBLIC_ROOT_DOMAIN leer, z. B. auf *.netlify.app oder lokal)
 * laufen alle Bereiche über Pfade: /, /coach, …
 * Geteilte Routen (/konto, /admin, /checkout, /api, Rechtliches) gibt es auf jedem Host.
 */
export type SiteKey = "hub" | "coach";
export type SiteCtx = { root: string | null; current: SiteKey | null };

export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim().toLowerCase() || null;

const PREFIX: Record<SiteKey, string> = { hub: "", coach: "/coach" };
const SUBDOMAIN: Record<SiteKey, string | null> = { hub: null, coach: "coach" };

export function hostOf(host: string | null | undefined) {
  return (host ?? "").split(":")[0].trim().toLowerCase();
}

export function siteFromHost(host: string | null | undefined): SiteCtx {
  const h = hostOf(host);
  if (!ROOT_DOMAIN || !h) return { root: ROOT_DOMAIN, current: null };
  if (h === ROOT_DOMAIN || h === `www.${ROOT_DOMAIN}`) return { root: ROOT_DOMAIN, current: "hub" };
  for (const key of Object.keys(SUBDOMAIN) as SiteKey[]) {
    if (SUBDOMAIN[key] && h === `${SUBDOMAIN[key]}.${ROOT_DOMAIN}`) return { root: ROOT_DOMAIN, current: key };
  }
  return { root: ROOT_DOMAIN, current: null };
}

/** Link auf eine Seite eines Bereichs – relativ, wenn möglich, sonst absolut zur Subdomain. */
export function siteHref(ctx: SiteCtx, site: SiteKey, path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (!ctx.root || ctx.current === null) {
    const pre = PREFIX[site];
    if (!pre) return p;
    return p === "/" ? pre : p.startsWith("/?") ? `${pre}${p.slice(1)}` : `${pre}${p}`;
  }
  if (ctx.current === site) return p;
  const sub = SUBDOMAIN[site];
  const host = sub ? `${sub}.${ctx.root}` : ctx.root;
  return `https://${host}${p === "/" ? "" : p}`;
}

/** Cookie-Domain: auf der eigenen Domain für alle Subdomains gültig (ein Login für alles). */
export function cookieDomainFor(host: string | null | undefined) {
  const h = hostOf(host);
  if (!ROOT_DOMAIN || !h) return undefined;
  return h === ROOT_DOMAIN || h.endsWith(`.${ROOT_DOMAIN}`) ? `.${ROOT_DOMAIN}` : undefined;
}
