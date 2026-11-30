import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { href } from "@/lib/site-server";
import { ROOT_DOMAIN } from "@/lib/sites";
import { site } from "@/lib/site";
import { chf, getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HubHome() {
  const settings = await getSettings();
  const coachHome = await href("coach", "/");
  const quick = [
    { t: "Trainingsplan", d: "5-Tage-Split zum Abhaken", href: await href("coach", "/plaene/trainingsplan") },
    { t: "Live-Coaching", d: "30 oder 60 Minuten per Video", href: await href("coach", "/buchen") },
    { t: "Kundenbereich", d: "Pläne und Termine", href: "/konto" },
  ];
  const socials = [
    { label: "TikTok", href: site.socials.tiktok },
    { label: "Instagram", href: site.socials.instagram },
  ].filter((s) => s.href);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 md:pt-24">
      <p className="label">Zajshoo</p>
      <h1 className="heading mt-5 max-w-4xl text-[clamp(3rem,8vw,6.2rem)]">
        Training, Coaching <span className="text-fg-dim">– und bald mehr.</span>
      </h1>
      <p className="lead mt-6 max-w-xl">
        Alles von Zajshoo an einem Ort: der eigene Trainingsplan, Live-Coaching per Video und demnächst der Shop.
      </p>

      <div className="mt-14 grid gap-5 md:grid-cols-[1.35fr_1fr]">
        <Link
          href={coachHome}
          className="group relative flex min-h-[22rem] flex-col justify-between overflow-hidden rounded-[calc(var(--radius-card)*1.4)] bg-accent p-7 text-white transition-colors hover:bg-accent-hover sm:p-10"
        >
          <div className="flex items-start justify-between gap-4">
            <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium">{ROOT_DOMAIN ? `coach.${ROOT_DOMAIN}` : "Coach"}</span>
            <span className="grid size-12 place-items-center rounded-full bg-white text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
              <ArrowUpRight size={22} />
            </span>
          </div>
          <div>
            <h2 className="heading text-[clamp(2.8rem,6vw,4.6rem)]">Coach</h2>
            <p className="mt-3 max-w-md text-lg leading-relaxed text-white/85">
              Trainingsplan, Ernährungsplan und Live-Coaching per Video. Ab {chf(settings.coaching.price30)} für 30 Minuten.
            </p>
          </div>
        </Link>

        <div id="shop" className="flex min-h-[22rem] flex-col justify-between rounded-[calc(var(--radius-card)*1.4)] bg-sand p-7 sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <span className="rounded-full bg-surface px-3 py-1 text-sm font-medium text-fg-muted">
              {ROOT_DOMAIN ? `shop.${ROOT_DOMAIN}` : "Shop"}
            </span>
            <span className="rounded-full border border-line-strong px-3 py-1 text-sm font-medium text-fg-muted">Bald</span>
          </div>
          <div>
            <h2 className="heading text-[clamp(2.8rem,6vw,4.6rem)] text-fg">Shop</h2>
            <p className="mt-3 max-w-sm text-lg leading-relaxed text-fg-muted">
              Hier kommt bald mehr. {socials.length ? "Folg Zajshoo, damit du nichts verpasst." : ""}
            </p>
            {socials.length ? (
              <div className="mt-5 flex gap-2">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    {s.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {quick.map((i) => (
          <Link
            key={i.t}
            href={i.href}
            className="card group flex items-center justify-between gap-4 p-5 transition-colors hover:border-line-strong"
          >
            <span>
              <span className="block font-semibold">{i.t}</span>
              <span className="text-sm text-fg-dim">{i.d}</span>
            </span>
            <ArrowUpRight size={18} className="shrink-0 text-fg-dim transition-colors group-hover:text-accent" />
          </Link>
        ))}
      </div>
    </div>
  );
}
