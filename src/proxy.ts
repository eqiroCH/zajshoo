import { NextResponse, type NextRequest } from "next/server";

// Host-basiertes Routing, aktiv sobald NEXT_PUBLIC_ROOT_DOMAIN gesetzt ist (z. B. "zajshoo.ch").
//   coach.<domain>/x  → intern /coach/x
//   <domain>/coach/x  → 308 auf coach.<domain>/x
const ROOT = process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim().toLowerCase();

// Routen, die es auf jedem Host gibt
const SHARED = ["/api", "/admin", "/konto", "/checkout", "/impressum", "/datenschutz", "/agb", "/robots.txt", "/sitemap.xml", "/icon.svg", "/opengraph-image"];
const isShared = (p: string) => SHARED.some((s) => p === s || p.startsWith(`${s}/`));
const isCoachPath = (p: string) => p === "/coach" || p.startsWith("/coach/");

export function proxy(req: NextRequest) {
  if (!ROOT) return NextResponse.next();
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname, search } = req.nextUrl;

  if (host === `coach.${ROOT}`) {
    if (isCoachPath(pathname)) {
      return NextResponse.redirect(`https://${host}${pathname.slice("/coach".length) || "/"}${search}`, 308);
    }
    if (isShared(pathname)) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = `/coach${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url);
  }

  if ((host === ROOT || host === `www.${ROOT}`) && isCoachPath(pathname)) {
    return NextResponse.redirect(`https://coach.${ROOT}${pathname.slice("/coach".length) || "/"}${search}`, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
};
