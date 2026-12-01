import Link from "next/link";
import { UserRound } from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { href } from "@/lib/site-server";

/** Schwebende Kopfzeile – `coach` für den Coaching-Bereich und geteilte Seiten, `hub` für die Dachseite. */
export async function Header({ variant = "coach" }: { variant?: "coach" | "hub" }) {
  const coach = (p: string) => href("coach", p);
  const nav =
    variant === "coach"
      ? [
          { href: await coach("/plaene/trainingsplan"), label: "Trainingsplan" },
          { href: await coach("/plaene/ernaehrungsplan"), label: "Ernährung" },
          { href: await coach("/buchen"), label: "Coaching" },
        ]
      : [
          { href: await coach("/"), label: "Coach" },
          { href: "#shop", label: "Shop" },
        ];
  const cta = variant === "coach" ? { href: await coach("/buchen"), label: "Termin buchen" } : { href: await coach("/"), label: "Zum Coaching" };
  const home = variant === "coach" ? await coach("/") : await href("hub", "/");

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex h-[3.75rem] max-w-6xl items-center justify-between gap-4 rounded-[0.9rem] border-2 border-line bg-surface/90 pr-2 pl-5 shadow-[0_10px_30px_-18px_rgb(31_26_20/0.35)] backdrop-blur-md">
        <Logo href={home} area={variant === "coach" ? "Coach" : undefined} />
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-md px-3.5 py-2 text-[0.82rem] font-extrabold tracking-[0.06em] text-fg-muted uppercase transition-colors hover:bg-volt hover:text-fg"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/konto" className="btn btn-ghost btn-sm btn-icon hidden md:inline-flex" aria-label="Kundenbereich" title="Kundenbereich">
            <UserRound size={19} />
          </Link>
          <Link href={cta.href} className="btn btn-primary btn-sm hidden md:inline-flex">
            {cta.label}
          </Link>
          <MobileMenu items={[...nav, { href: "/konto", label: "Kundenbereich" }]} cta={cta} />
        </div>
      </div>
    </header>
  );
}
