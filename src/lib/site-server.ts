import "server-only";
import { headers } from "next/headers";
import { ROOT_DOMAIN, hostOf, siteFromHost, siteHref, type SiteKey } from "./sites";
import { site } from "./site";

export async function getSiteCtx() {
  return siteFromHost((await headers()).get("host"));
}

/** Link für Server Components */
export async function href(siteKey: SiteKey, path = "/") {
  return siteHref(await getSiteCtx(), siteKey, path);
}

/** Herkunft einer Anfrage – nur für bekannte Hosts, sonst SITE_URL. */
export function requestOrigin(req: Request) {
  const host = hostOf(req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host);
  const rawHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
  const trusted =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".localhost") ||
    host.endsWith(".netlify.app") ||
    (!!ROOT_DOMAIN && (host === ROOT_DOMAIN || host.endsWith(`.${ROOT_DOMAIN}`)));
  if (!trusted) return site.url.replace(/\/$/, "");
  const local = host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost");
  return `${local ? "http" : "https"}://${rawHost}`;
}

/** Absolute URL zu einer Bereichsseite, ausgehend von einer Anfrage (z. B. für Stripe-Redirects). */
export function absoluteHref(req: Request, siteKey: SiteKey, path = "/") {
  const ctx = siteFromHost(req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  const h = siteHref(ctx, siteKey, path);
  return h.startsWith("http") ? h : `${requestOrigin(req)}${h}`;
}
