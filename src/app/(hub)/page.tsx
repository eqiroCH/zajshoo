import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Dumbbell, ShoppingBag, UserRound, Zap } from "lucide-react";
import { Crown } from "@/components/Crown";
import { ZMark } from "@/components/Logo";
import { href } from "@/lib/site-server";
import { ROOT_DOMAIN } from "@/lib/sites";
import { site } from "@/lib/site";
import { chf, getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HubHome() {
  const settings = await getSettings();
  const coachHome = await href("coach", "/");
  const book = await href("coach", "/buchen");
  const quick = [
    { t: "Trainingsplan", d: "5-Tage-Split zum Abhaken", href: await href("coach", "/plaene/trainingsplan"), icon: Dumbbell },
    { t: "Live-Coaching", d: "Training, Plan oder Lifecoaching", href: book, icon: CalendarDays },
    { t: "Kundenbereich", d: "Pläne und Termine", href: "/konto", icon: UserRound },
  ];
  const socials = [
    { label: "Instagram", href: site.socials.instagram },
    { label: "TikTok", href: site.socials.tiktok },
  ].filter((s) => s.href);

  return (
    <div className="pb-24">
      {/* HERO: Tinte, Kreide-Krone und eine Aura, die von unten aufgeht */}
      <section className="px-3 pt-4 sm:px-5">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-ink px-5 pt-12 pb-14 text-chalk sm:px-10 md:pt-16 md:pb-16 lg:px-14">
          <span aria-hidden className="aura absolute -right-40 -bottom-[30rem] size-[60rem]" />
          <div className="relative">
            <span className="sticker">
              <Zap size={14} strokeWidth={3} /> Training · Coaching · bald Shop
            </span>
            <h1 className="heading mt-9 max-w-4xl text-[clamp(3.3rem,8.6vw,7rem)]">
              Training,{" "}
              <span className="relative inline-block">
                Coaching
                <Crown className="absolute -top-[0.5em] -right-[0.5em] w-[0.72em] rotate-[14deg] text-accent" />
              </span>
              <br />
              <em>und bald mehr.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-chalk/70">
              Alles von Zajshoo an einem Ort: der eigene Trainingsplan, 1:1-Coaching per Video und demnächst der Shop.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={coachHome} className="btn btn-primary">
                Zum Coaching <ArrowRight size={18} strokeWidth={2.5} />
              </Link>
              <Link href={book} className="btn btn-outline">
                Termin buchen
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mt-6 grid gap-5 md:grid-cols-[1.35fr_1fr]">
          <Link
            href={coachHome}
            className="pop group relative flex min-h-[22rem] flex-col justify-between overflow-hidden rounded-[2rem] bg-accent p-7 text-ink [--lip:var(--color-accent-deep)] sm:p-10"
          >
            <span aria-hidden className="stripes absolute inset-0" />
            <ZMark className="absolute -right-10 -bottom-12 w-72 text-ink/10 transition-transform duration-500 ease-snap group-hover:-rotate-6" />
            <div className="relative flex items-start justify-between gap-4">
              <span className="rounded-full bg-ink/10 px-3 py-1.5 text-sm font-bold">{ROOT_DOMAIN ? `coach.${ROOT_DOMAIN}` : "Coach"}</span>
              <span className="arrow-dot size-14 bg-ink text-chalk">
                <ArrowUpRight size={26} />
              </span>
            </div>
            <div className="relative">
              <h2 className="heading text-[clamp(3.4rem,7vw,5.8rem)]">Coach</h2>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-ink/80">
                Trainingsplan, Ernährungsplan und Live-Coaching per Video. Ab {chf(settings.coaching.price30)} für 30 Minuten.
              </p>
              <span className="btn btn-dark mt-7">
                Zum Coaching <ArrowRight size={18} />
              </span>
            </div>
          </Link>

          <div
            id="shop"
            className="relative flex min-h-[22rem] flex-col justify-between overflow-hidden rounded-[2rem] border-2 border-dashed border-line-strong bg-surface p-7 sm:p-10"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="rounded-full bg-sand px-3 py-1.5 text-sm font-bold text-fg-muted">
                {ROOT_DOMAIN ? `shop.${ROOT_DOMAIN}` : "Shop"}
              </span>
              <span className="sticker [--tilt:4deg]">Bald</span>
            </div>
            <div>
              <span className="grid size-14 place-items-center rounded-full bg-ink text-chalk">
                <ShoppingBag size={24} />
              </span>
              <h2 className="heading mt-5 text-[clamp(3.4rem,7vw,5.8rem)] text-fg">Shop</h2>
              <p className="mt-3 max-w-sm text-lg leading-relaxed text-fg-muted">
                Hier kommt bald mehr. {socials.length ? "Folg Zajshoo, damit du nichts verpasst." : ""}
              </p>
              {socials.length ? (
                <div className="mt-5 flex gap-2">
                  {socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                      {s.label} <ArrowUpRight size={16} />
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {quick.map((i) => (
            <Link key={i.t} href={i.href} className="card pop group flex items-center gap-4 p-4 sm:p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-chalk">
                <i.icon size={21} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="heading block text-[1.45rem]">{i.t}</span>
                <span className="block text-sm text-fg-dim">{i.d}</span>
              </span>
              <ArrowRight size={20} className="shrink-0 text-fg-dim transition-[transform,color] group-hover:translate-x-1 group-hover:text-accent-ink" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
