import Link from "next/link";
import { site } from "@/lib/site";
import { href } from "@/lib/site-server";
import { Logo } from "./Logo";

export async function Footer() {
  const year = new Date().getFullYear();
  const coach = (p: string) => href("coach", p);
  const socials = [
    { label: "TikTok", href: site.socials.tiktok },
    { label: "Instagram", href: site.socials.instagram },
  ].filter((s) => s.href);
  const link = "-mx-2 rounded px-2 py-0.5 font-semibold text-fg-muted transition-colors hover:bg-volt hover:text-fg";

  return (
    <footer className="mt-auto rounded-t-[1.25rem] bg-sand">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo href={await href("hub", "/")} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">Training, Coaching und bald mehr. Preise in CHF.</p>
        </div>
        <div>
          <p className="label mb-3">Coach</p>
          <ul className="space-y-1.5 text-sm">
            <li><Link className={link} href={await coach("/plaene/trainingsplan")}>Trainingsplan</Link></li>
            <li><Link className={link} href={await coach("/plaene/ernaehrungsplan")}>Ernährungsplan</Link></li>
            <li><Link className={link} href={await coach("/buchen")}>Live-Coaching</Link></li>
          </ul>
        </div>
        <div>
          <p className="label mb-3">Konto</p>
          <ul className="space-y-1.5 text-sm">
            <li><Link className={link} href="/konto">Kundenbereich</Link></li>
            <li><Link className={link} href="/konto?modus=registrieren">Konto erstellen</Link></li>
          </ul>
        </div>
        <div>
          <p className="label mb-3">Kontakt</p>
          <ul className="space-y-1.5 text-sm">
            <li><a className={link} href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>
            {socials.map((s) => (
              <li key={s.label}><a className={link} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t-2 border-bg">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-fg-dim sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} {site.brand}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li><Link className="hover:text-accent" href="/impressum">Impressum</Link></li>
            <li><Link className="hover:text-accent" href="/datenschutz">Datenschutz</Link></li>
            <li><Link className="hover:text-accent" href="/agb">AGB</Link></li>
            <li><a className="hover:text-accent" href={site.eqiro} target="_blank" rel="noopener noreferrer">Website: Eqiro</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
