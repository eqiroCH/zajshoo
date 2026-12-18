import Link from "next/link";
import { site } from "@/lib/site";
import { href } from "@/lib/site-server";

/** Footer: Links oben, darunter die Wortmarke über die ganze Breite wie auf einem Trikot. */
export async function Footer() {
  const year = new Date().getFullYear();
  const coach = (p: string) => href("coach", p);
  const socials = [
    { label: "TikTok", href: site.socials.tiktok },
    { label: "Instagram", href: site.socials.instagram },
  ].filter((s) => s.href);
  const link = "-mx-2 rounded px-2 py-0.5 font-semibold text-fg-muted transition-colors hover:bg-ice hover:text-fg";

  return (
    <footer className="mt-auto overflow-hidden rounded-t-[1.25rem] bg-sand">
      <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <p className="col-span-2 max-w-xs text-sm leading-relaxed text-fg-muted sm:col-span-3 md:col-span-1">
            Training, Coaching und bald mehr. Preise in CHF.
          </p>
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

        <div className="mt-12 flex flex-col gap-3 border-t-2 border-bg pt-6 text-xs text-fg-dim sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.brand}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li><Link className="hover:text-accent-ink" href="/impressum">Impressum</Link></li>
            <li><Link className="hover:text-accent-ink" href="/datenschutz">Datenschutz</Link></li>
            <li><Link className="hover:text-accent-ink" href="/agb">AGB</Link></li>
            <li><a className="hover:text-accent-ink" href={site.eqiro} target="_blank" rel="noopener noreferrer">Website: Eqiro</a></li>
          </ul>
        </div>

        {/* Wortmarke füllt die Breite: Schriftgrösse aus der Containerbreite (Breite ≈ 4,7 em) */}
        <div className="@container mt-8 sm:mt-10">
          <Link
            href={await href("hub", "/")}
            aria-label="Zajshoo – Startseite"
            className="group wordmark -mb-[0.03em] flex items-end text-[21cqw] leading-[0.8] text-fg"
          >
            Zajshoo
            <span
              aria-hidden
              className="mb-[0.07em] ml-[0.05em] inline-block size-[0.2em] bg-accent transition-transform group-hover:scale-110"
            />
          </Link>
        </div>
      </div>
    </footer>
  );
}
