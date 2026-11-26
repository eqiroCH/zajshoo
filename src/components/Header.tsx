import Link from "next/link";
import { UserRound } from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

const nav = [
  { href: "/shop/trainingsplan", label: "Trainingsplan" },
  { href: "/shop/ernaehrungsplan", label: "Ernährung" },
  { href: "/coaching", label: "Coaching" },
  { href: "/konto", label: "Kundenbereich" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-7 md:flex">
          {nav.slice(0, 3).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold tracking-wide text-smoke uppercase transition-colors hover:text-chalk"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/konto"
            className="hidden size-11 place-items-center text-smoke transition-colors hover:text-chalk md:grid"
            aria-label="Kundenbereich"
            title="Kundenbereich"
          >
            <UserRound size={21} />
          </Link>
          <Link href="/coaching" className="btn btn-primary hidden min-h-10 px-4 text-sm md:inline-flex">
            Coaching buchen
          </Link>
          <MobileMenu items={nav} />
        </div>
      </div>
    </header>
  );
}
