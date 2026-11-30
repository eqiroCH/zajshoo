import Link from "next/link";
import { UserRound } from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { href } from "@/lib/site-server";

/** Kopfzeile – `coach` für den Coaching-Bereich und geteilte Seiten, `hub` für die Dachseite. */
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
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Logo href={home} area={variant === "coach" ? "Coach" : undefined} />
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link key={item.label} href={item.href} className="rounded-full px-3.5 py-2 text-[0.95rem] font-medium text-fg-muted transition-colors hover:bg-sand hover:text-fg">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <Link href="/konto" className="hidden size-10 place-items-center rounded-full text-fg-muted transition-colors hover:bg-sand hover:text-fg md:grid" aria-label="Kundenbereich" title="Kundenbereich">
            <UserRound size={20} />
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
