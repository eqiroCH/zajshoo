import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Dumbbell, ShoppingBag, UserRound, Zap } from "lucide-react";
import { href } from "@/lib/site-server";
import { ROOT_DOMAIN } from "@/lib/sites";
import { site } from "@/lib/site";
import { chf, getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HubHome() {
  const settings = await getSettings();
  const coachHome = await href("coach", "/");
  const quick = [
    { t: "Trainingsplan", d: "5-Tage-Split zum Abhaken", href: await href("coach", "/plaene/trainingsplan"), icon: Dumbbell, c: "bg-coal text-volt" },
    { t: "Live-Coaching", d: "30 oder 60 Minuten per Video", href: await href("coach", "/buchen"), icon: CalendarDays, c: "bg-coal text-volt" },
    { t: "Kundenbereich", d: "Pläne und Termine", href: "/konto", icon: UserRound, c: "bg-coal text-volt" },
  ];
  const socials = [
    { label: "TikTok", href: site.socials.tiktok },
    { label: "Instagram", href: site.socials.instagram },
  ].filter((s) => s.href);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6 md:pt-16">
      <span className="sticker">
        <Zap size={14} strokeWidth={3} /> Training · Coaching · bald Shop
      </span>
      <h1 className="heading mt-7 max-w-4xl text-[clamp(3.2rem,8.4vw,6.6rem)]">
        Training, <span className="marker">Coaching</span>
        <br />
        <em className="text-accent">und bald mehr.</em>
      </h1>
      <p className="lead mt-6 max-w-xl">
        Alles von Zajshoo an einem Ort: der eigene Trainingsplan, Live-Coaching per Video und demnächst der Shop.
      </p>

      <div className="mt-12 grid gap-5 md:grid-cols-[1.35fr_1fr]">
        <Link
          href={coachHome}
          className="pop group relative flex min-h-[22rem] flex-col justify-between overflow-hidden rounded-[1.25rem] bg-accent p-7 text-white [--lip:var(--color-accent-deep)] sm:p-10"
        >
          <span aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(-55deg,transparent_0_22px,rgb(0_0_0/0.07)_22px_44px)]" />
          <span aria-hidden className="absolute -right-8 bottom-10 h-9 w-56 -skew-x-[20deg] bg-volt transition-transform duration-300 group-hover:-translate-x-4" />
          <div className="relative flex items-start justify-between gap-4">
            <span className="rounded-md bg-black/20 px-3 py-1.5 text-xs font-black tracking-[0.1em] uppercase">{ROOT_DOMAIN ? `coach.${ROOT_DOMAIN}` : "Coach"}</span>
            <span className="arrow-dot size-14 text-accent">
              <ArrowUpRight size={26} />
            </span>
          </div>
          <div className="relative">
            <h2 className="heading text-[clamp(3.4rem,7vw,5.6rem)]">Coach</h2>
            <p className="mt-3 max-w-md text-lg leading-relaxed text-white/90">
              Trainingsplan, Ernährungsplan und Live-Coaching per Video. Ab {chf(settings.coaching.price30)} für 30 Minuten.
            </p>
            <span className="btn btn-light mt-7">
              Zum Coaching <ArrowRight size={18} />
            </span>
          </div>
        </Link>

        <div
          id="shop"
          className="relative flex min-h-[22rem] flex-col justify-between overflow-hidden rounded-[1.25rem] border-2 border-dashed border-steel-deep bg-steel-soft p-7 sm:p-10"
        >
          <div className="flex items-start justify-between gap-4">
            <span className="rounded-md bg-surface px-3 py-1.5 text-xs font-black tracking-[0.1em] text-fg-muted uppercase">
              {ROOT_DOMAIN ? `shop.${ROOT_DOMAIN}` : "Shop"}
            </span>
            <span className="sticker [--tilt:4deg]">Bald!</span>
          </div>
          <div>
            <span className="grid size-14 place-items-center rounded-lg bg-coal text-white">
              <ShoppingBag size={24} />
            </span>
            <h2 className="heading mt-5 text-[clamp(3.4rem,7vw,5.6rem)] text-fg">Shop</h2>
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

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {quick.map((i) => (
          <Link key={i.t} href={i.href} className="card pop group flex items-center gap-4 p-4 sm:p-5">
            <span className={`grid size-12 shrink-0 place-items-center rounded-lg ${i.c}`}>
              <i.icon size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="heading block text-xl">{i.t}</span>
              <span className="block text-sm text-fg-dim">{i.d}</span>
            </span>
            <ArrowRight size={20} className="shrink-0 text-fg-dim transition-all group-hover:translate-x-1 group-hover:text-accent" />
          </Link>
        ))}
      </div>
    </div>
  );
}
