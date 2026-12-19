import Link from "next/link";
import { Crown } from "./Crown";
import { ZMark } from "./Logo";
import { site } from "@/lib/site";
import { href } from "@/lib/site-server";

/** Footer auf Tinte: Links oben, darunter die Wortmarke über die ganze Breite, mit Kreide-Krone. */
export async function Footer() {
  const year = new Date().getFullYear();
  const coach = (p: string) => href("coach", p);
  const socials = [
    { label: "Instagram", href: site.socials.instagram },
    { label: "TikTok", href: site.socials.tiktok },
  ].filter((s) => s.href);
  const link = "-mx-2 rounded-full px-2 py-0.5 font-medium text-chalk/70 transition-colors hover:bg-chalk/10 hover:text-chalk";

  return (
    <footer className="mt-auto overflow-hidden rounded-t-[2rem] bg-ink text-chalk">
      <div className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-3 md:col-span-1">
            <span className="grid size-11 place-items-center rounded-[0.8rem] bg-accent text-ink">
              <ZMark className="size-7" />
            </span>
            <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed text-chalk/65">Training, Coaching und bald mehr. Preise in CHF.</p>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-chalk/45">Coach</p>
            <ul className="space-y-1.5 text-[0.95rem]">
              <li><Link className={link} href={await coach("/plaene/trainingsplan")}>Trainingsplan</Link></li>
              <li><Link className={link} href={await coach("/plaene/ernaehrungsplan")}>Ernährungsplan</Link></li>
              <li><Link className={link} href={await coach("/buchen")}>Live-Coaching</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-chalk/45">Konto</p>
            <ul className="space-y-1.5 text-[0.95rem]">
              <li><Link className={link} href="/konto">Kundenbereich</Link></li>
              <li><Link className={link} href="/konto?modus=registrieren">Konto erstellen</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold text-chalk/45">Kontakt</p>
            <ul className="space-y-1.5 text-[0.95rem]">
              <li><a className={link} href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>
              {socials.map((s) => (
                <li key={s.label}><a className={link} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-chalk/12 pt-6 text-sm text-chalk/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.brand}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li><Link className="transition-colors hover:text-accent" href="/impressum">Impressum</Link></li>
            <li><Link className="transition-colors hover:text-accent" href="/datenschutz">Datenschutz</Link></li>
            <li><Link className="transition-colors hover:text-accent" href="/agb">AGB</Link></li>
            <li><a className="transition-colors hover:text-accent" href={site.eqiro} target="_blank" rel="noopener noreferrer">Website: Eqiro</a></li>
          </ul>
        </div>

        {/* Wortmarke füllt die Breite (Breite ≈ 2,78 em); die Krone sitzt auf dem «j» */}
        <div className="@container relative mt-14 sm:mt-20">
          <Link
            href={await href("hub", "/")}
            aria-label="Zajshoo – Startseite"
            className="group wordmark relative block pb-[0.06em] text-[35.5cqw] leading-[0.9] text-chalk transition-colors hover:text-accent"
          >
            zajshoo
            <Crown className="absolute top-[-0.12em] left-[0.765em] w-[0.36em] -rotate-12 text-accent transition-transform duration-300 ease-snap group-hover:-translate-y-[0.04em] group-hover:-rotate-6" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
