import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  const year = new Date().getFullYear();
  const socials = [
    { label: "TikTok", href: site.socials.tiktok },
    { label: "Instagram", href: site.socials.instagram },
  ].filter((s) => s.href);

  return (
    <footer className="mt-auto border-t border-line bg-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-smoke">
            Trainingsplan, Ernährungsplan und Live-Coaching per Video. Bezahlt wird in CHF.
          </p>
        </div>
        <div>
          <p className="label">Angebot</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="text-smoke hover:text-chalk" href="/shop/trainingsplan">Trainingsplan</Link></li>
            <li><Link className="text-smoke hover:text-chalk" href="/shop/ernaehrungsplan">Ernährungsplan</Link></li>
            <li><Link className="text-smoke hover:text-chalk" href="/coaching">Live-Coaching</Link></li>
            <li><Link className="text-smoke hover:text-chalk" href="/konto">Kundenbereich</Link></li>
          </ul>
        </div>
        <div>
          <p className="label">Kontakt</p>
          <ul className="space-y-2 text-sm">
            <li><a className="text-smoke hover:text-chalk" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>
            {socials.map((s) => (
              <li key={s.label}>
                <a className="text-smoke hover:text-chalk" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-ash sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} {site.brand}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li><Link className="hover:text-chalk" href="/impressum">Impressum</Link></li>
            <li><Link className="hover:text-chalk" href="/datenschutz">Datenschutz</Link></li>
            <li><Link className="hover:text-chalk" href="/agb">AGB</Link></li>
            <li><a className="hover:text-chalk" href={site.eqiro} target="_blank" rel="noopener noreferrer">Website: Eqiro</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
