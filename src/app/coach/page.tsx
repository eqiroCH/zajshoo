import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, CreditCard, Dumbbell, Flame, Plus, Salad, Video } from "lucide-react";
import { Burst } from "@/components/Burst";
import { WeekSplit } from "@/components/WeekSplit";
import { PlanDayPreview } from "@/components/PlanDay";
import { chf, getSettings, productInfo } from "@/lib/settings";
import { distinctExercises, plan } from "@/lib/plan";
import { productFile } from "@/lib/files";
import { stripeConfigured } from "@/lib/stripe";
import { site } from "@/lib/site";
import { href } from "@/lib/site-server";
import { todayZurich, weekdayOf } from "@/lib/time";

export const dynamic = "force-dynamic";

const DAY_KEYS = ["so", "mo", "di", "mi", "do", "fr", "sa"];

export default async function CoachHome() {
  const [settings, nutritionFile] = await Promise.all([getSettings(), productFile("ernaehrungsplan")]);
  const tp = settings.products.trainingsplan;
  const ep = settings.products.ernaehrungsplan;
  const nutritionReady = ep.active && !!nutritionFile;
  const trainingDays = plan.filter((d) => !d.rest).length;
  const online = stripeConfigured();
  const link = {
    plan: await href("coach", "/plaene/trainingsplan"),
    nutrition: await href("coach", "/plaene/ernaehrungsplan"),
    book: await href("coach", "/buchen"),
  };

  const faqs = [
    {
      q: "Wie bekomme ich den Trainingsplan?",
      a: "Direkt nach der Zahlung ist er in deinem Kundenbereich freigeschaltet: als Plan zum Abhaken auf dem Handy und zum Speichern als PDF.",
    },
    {
      q: "Wie läuft das Live-Coaching ab?",
      a: "Du wählst 30 oder 60 Minuten und einen freien Termin. Das Coaching findet per Video-Call statt. Den Link findest du vor dem Termin in deinem Kundenbereich und per E-Mail.",
    },
    {
      q: "Wie kann ich bezahlen?",
      a: online
        ? "Mit TWINT oder Karte über die gesicherte Bezahlseite von Stripe. Alle Preise in CHF."
        : "Nach der Bestellung bekommst du die Zahlungsangaben (TWINT oder Überweisung) per E-Mail. Alle Preise in CHF.",
    },
    {
      q: "Welche Geräte brauche ich?",
      a: "Der Plan arbeitet mit dem, was in den meisten Gyms steht: Kabelturm, Butterfly-Maschine, Hantelbank, Beinpresse, Beinbeuger/-strecker, Klimmzugstange und Kurzhanteln.",
    },
    {
      q: "Kann ich einen Coaching-Termin verschieben?",
      a: `Schreib so früh wie möglich an ${site.contact.email}, dann finden wir einen neuen Termin.`,
    },
  ];

  const stats = [
    { v: String(trainingDays), l: "Trainingstage", c: "bg-volt" },
    { v: String(distinctExercises), l: "Übungen", c: "bg-lilac" },
    { v: "30/60", l: "Min. Coaching", c: "bg-blush" },
  ];

  return (
    <>
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl gap-14 px-4 pt-12 pb-20 sm:px-6 md:pt-16 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-12">
        <div>
          <span className="sticker">
            <Flame size={16} /> Zajshoos eigener 5-Tage-Split
          </span>
          <h1 className="heading mt-7 text-[clamp(2.3rem,5vw,3.8rem)]">
            Trainiere mit <span className="marker">Plan.</span>
            <br />
            <span className="text-accent">Und mit Coach.</span>
          </h1>
          <p className="lead mt-6 max-w-xl">
            Jede Übung in der richtigen Reihenfolge, Montag bis Freitag. Und wenn du Feedback willst: Live-Coaching per Video,
            30 oder 60 Minuten.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={link.plan} className="btn btn-primary">
              Trainingsplan ansehen <ArrowRight size={18} />
            </Link>
            <Link href={link.book} className="btn btn-ghost">
              <Video size={18} /> Coaching buchen
            </Link>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-2.5">
            {stats.map((s, i) => (
              <div key={s.l} className={`rounded-2xl px-3.5 py-3 ${s.c} ${i === 1 ? "rotate-1" : i === 2 ? "-rotate-1" : ""}`}>
                <dt className="sr-only">{s.l}</dt>
                <dd>
                  <span className="heading block text-[1.7rem] sm:text-3xl">{s.v}</span>
                  <span className="mt-0.5 block text-[0.8rem] font-semibold text-fg/70">{s.l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative">
          <WeekSplit highlight={DAY_KEYS[weekdayOf(todayZurich())]} />
          {tp.active ? (
            <Link
              href={link.plan}
              aria-label={`Trainingsplan für ${chf(tp.price)}`}
              className="absolute -right-2 -bottom-12 transition-transform hover:scale-110 sm:-right-8"
            >
              <Burst>
                Plan
                <br />
                {chf(tp.price)}
              </Burst>
            </Link>
          ) : null}
        </div>
      </section>

      {/* DER PLAN */}
      <section id="plan" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 rounded-[2rem] bg-lilac-soft p-5 py-10 sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:gap-12 lg:p-12">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">Der Trainingsplan</span>
            <h2 className="heading mt-5 text-[clamp(2rem,3.6vw,2.8rem)]">Fünf Tage. Kein Rätselraten.</h2>
            <p className="lead mt-5">
              Jeder Tag hat seinen Fokus, jede Übung ihren Platz. Montag bis Freitag Gym, am Wochenende Pause. Optional hängst du
              30 Minuten Cardio dran.
            </p>
            <ul className="mt-7 space-y-2.5">
              {productInfo.trainingsplan.includes.map((i) => (
                <li key={i} className="flex items-start gap-3 text-[0.95rem] font-medium">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-volt">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  {i}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href={link.plan} className="btn btn-primary">
                Für {chf(tp.price)} holen <ArrowRight size={18} />
              </Link>
              <span className="text-sm font-medium text-fg-dim">Einmalig, sofort freigeschaltet</span>
            </div>
          </div>
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-fg-muted">
              <span className="size-2 rounded-full bg-accent" /> Vorschau: Montag
            </p>
            <PlanDayPreview day={plan[0]} />
          </div>
        </div>
      </section>

      {/* ANGEBOT */}
      <section id="angebot" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <span className="eyebrow">Angebot</span>
        <h2 className="heading mt-5 text-[clamp(2.1rem,4.6vw,3.3rem)]">Such dir aus, was du brauchst.</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <Offer
            href={link.plan}
            tone="volt"
            icon={<Dumbbell size={24} />}
            kicker="Plan"
            title={tp.name}
            text={tp.tagline}
            price={tp.active ? chf(tp.price) : "Nicht verfügbar"}
            cta="Zum Trainingsplan"
          />
          <Offer
            href={link.nutrition}
            tone="lilac"
            icon={<Salad size={24} />}
            kicker="Plan"
            title={ep.name}
            text={ep.tagline}
            price={nutritionReady ? chf(ep.price) : "Bald verfügbar"}
            cta={nutritionReady ? "Zum Ernährungsplan" : "Mehr erfahren"}
            soon={!nutritionReady}
          />
          <Link
            href={link.book}
            className="pop group flex flex-col rounded-[var(--radius-card)] bg-accent p-6 text-white [--lip:var(--color-accent-deep)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="grid size-14 place-items-center rounded-2xl bg-white/15">
                <Video size={24} />
              </span>
              <span className="arrow-dot text-accent">
                <ArrowUpRight size={22} />
              </span>
            </div>
            <p className="mt-7 text-sm font-bold text-white/75">Live-Coaching per Video</p>
            <h3 className="heading mt-2 text-3xl">1:1 mit Zajshoo</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-white/85">Technik, Plan, Fragen: Wir gehen durch, was dich weiterbringt.</p>
            <div className="mt-auto grid grid-cols-2 gap-2 pt-7">
              {([30, 60] as const).map((m) => (
                <span key={m} className="rounded-2xl bg-white/15 px-4 py-3">
                  <span className="block text-sm text-white/80">{m} Min.</span>
                  <span className="block text-lg font-extrabold">{chf(m === 30 ? settings.coaching.price30 : settings.coaching.price60)}</span>
                </span>
              ))}
            </div>
          </Link>
        </div>
      </section>

      {/* SO LÄUFT COACHING */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="rounded-[2rem] bg-sand p-5 py-10 sm:p-12">
          <span className="eyebrow">Live-Coaching</span>
          <h2 className="heading mt-5 max-w-xl text-[clamp(2rem,4.3vw,3.1rem)]">Buchen dauert eine Minute.</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { t: "Termin wählen", d: "30 oder 60 Minuten, Tag und Uhrzeit. Alles, was im Kalender frei ist, kannst du buchen.", icon: CalendarDays, c: "bg-volt" },
              {
                t: "Bezahlen",
                d: online ? "Mit TWINT oder Karte, sicher über Stripe. Danach ist der Termin fix." : "Du bekommst die Zahlungsangaben per E-Mail, danach ist der Termin fix.",
                icon: CreditCard,
                c: "bg-lilac",
              },
              { t: "Video-Call", d: "Den Link findest du vor dem Termin im Kundenbereich. Bring deine Fragen mit.", icon: Video, c: "bg-blush" },
            ].map((s, i) => (
              <li key={s.t} className="card relative p-6">
                <span className="absolute top-5 right-5 text-sm font-extrabold text-fg-faint">0{i + 1}</span>
                <span className={`grid size-12 place-items-center rounded-2xl ${s.c}`}>
                  <s.icon size={22} />
                </span>
                <h3 className="mt-5 text-lg font-bold">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-fg-muted">{s.d}</p>
              </li>
            ))}
          </ol>
          <Link href={link.book} className="btn btn-primary mt-9">
            Freie Termine ansehen <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 sm:px-6 sm:pb-24 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <span className="eyebrow">Fragen</span>
          <h2 className="heading mt-5 text-[clamp(2rem,4.3vw,3.1rem)]">Kurz erklärt.</h2>
          <p className="mt-4 text-fg-muted">
            Noch etwas offen?{" "}
            <a className="link" href={`mailto:${site.contact.email}`}>
              Schreib uns
            </a>
          </p>
        </div>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group card overflow-hidden transition-colors open:border-line-strong">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1.05rem] font-bold transition-colors hover:bg-bg sm:px-6 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand transition-all group-open:rotate-45 group-open:bg-accent group-open:text-white">
                  <Plus aria-hidden size={18} strokeWidth={2.5} />
                </span>
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-fg-muted sm:px-6">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-accent px-6 py-12 text-white sm:px-12 sm:py-14">
          <span aria-hidden className="absolute -right-16 -bottom-24 size-72 rounded-full bg-volt/90" />
          <span aria-hidden className="absolute right-40 -top-10 hidden size-24 rounded-full bg-lilac md:block" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="heading text-[clamp(2.2rem,5vw,3.4rem)]">Bereit für Montag?</h2>
              <p className="mt-3 max-w-md text-lg text-white/85">Plan holen, Termin buchen, loslegen.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={link.plan} className="btn btn-light">
                Trainingsplan holen <ArrowRight size={18} />
              </Link>
              <Link href={link.book} className="btn btn-dark">
                Coaching buchen <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const TONES = {
  volt: "bg-volt [--lip:var(--color-volt-deep)]",
  lilac: "bg-lilac [--lip:var(--color-lilac-deep)]",
};

function Offer(props: {
  href: string;
  tone: keyof typeof TONES;
  icon: React.ReactNode;
  kicker: string;
  title: string;
  text: string;
  price: string;
  cta: string;
  soon?: boolean;
}) {
  return (
    <Link href={props.href} className={`pop group flex flex-col rounded-[var(--radius-card)] p-6 text-fg sm:p-7 ${TONES[props.tone]}`}>
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-14 place-items-center rounded-2xl bg-white/60">{props.icon}</span>
        {props.soon ? (
          <span className="sticker bg-white shadow-[0_3px_0_rgb(31_26_20/0.15)]">Bald</span>
        ) : (
          <span className="arrow-dot">
            <ArrowUpRight size={22} />
          </span>
        )}
      </div>
      <p className="mt-7 text-sm font-bold text-fg/60">{props.kicker}</p>
      <h3 className="heading mt-2 text-3xl">{props.title}</h3>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-fg/75">{props.text}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-7">
        <span className="text-2xl font-extrabold">{props.price}</span>
        <span className="inline-flex items-center gap-1.5 text-sm font-bold underline decoration-2 underline-offset-4">
          {props.cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
