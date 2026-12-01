import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, CreditCard, Dumbbell, Plus, Salad, Video, Zap } from "lucide-react";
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
      a: "Du klickst im Kalender auf einen freien Tag, wählst 30 oder 60 Minuten und eine Uhrzeit. Das Coaching findet per Video-Call statt. Den Link findest du vor dem Termin in deinem Kundenbereich und per E-Mail.",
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
    { v: String(trainingDays), l: "Trainingstage" },
    { v: String(distinctExercises), l: "Übungen" },
    { v: "30/60", l: "Min. Coaching" },
  ];

  return (
    <>
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl gap-14 px-4 pt-12 pb-20 sm:px-6 md:pt-16 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
        <div className="min-w-0">
          <span className="sticker">
            <Zap size={14} strokeWidth={3} /> Zajshoos eigener 5-Tage-Split
          </span>
          <h1 className="heading mt-7 text-[clamp(3.3rem,8.6vw,6.6rem)]">
            Trainiere mit <span className="marker">Plan.</span>
            <br />
            <em className="text-accent">Und mit Coach.</em>
          </h1>
          <p className="lead mt-6 max-w-xl">
            Jede Übung in der richtigen Reihenfolge, Montag bis Freitag. Und wenn du Feedback willst: Live-Coaching per Video,
            30 oder 60 Minuten.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={link.plan} className="btn btn-primary">
              Trainingsplan holen <ArrowRight size={18} strokeWidth={2.5} />
            </Link>
            <Link href={link.book} className="btn btn-ghost">
              <Video size={18} strokeWidth={2.5} /> Coaching buchen
            </Link>
          </div>
          <dl className="mt-11 flex max-w-md divide-x-2 divide-line-strong border-y-2 border-line-strong">
            {stats.map((s) => (
              <div key={s.l} className="min-w-0 flex-1 px-3 py-3 first:pl-0 sm:px-4">
                <dt className="sr-only">{s.l}</dt>
                <dd>
                  <span className="heading block text-[2.1rem] sm:text-5xl">{s.v}</span>
                  <span className="mt-1 block text-[0.66rem] font-extrabold tracking-[0.06em] text-fg-dim uppercase sm:text-[0.72rem] sm:tracking-[0.1em]">{s.l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative">
          <WeekSplit highlight={DAY_KEYS[weekdayOf(todayZurich())]} dark />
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
        <div className="grid gap-10 rounded-[1.25rem] bg-ice-soft p-5 py-10 sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:gap-12 lg:p-12">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">Der Trainingsplan</span>
            <h2 className="heading mt-5 text-[clamp(2.6rem,5vw,3.9rem)]">
              Fünf Tage.
              <br />
              <em className="text-accent">Kein Rätselraten.</em>
            </h2>
            <p className="lead mt-5">
              Jeder Tag hat seinen Fokus, jede Übung ihren Platz. Montag bis Freitag Gym, am Wochenende Pause. Optional hängst du
              30 Minuten Cardio dran.
            </p>
            <ul className="mt-7 space-y-2.5">
              {productInfo.trainingsplan.includes.map((i) => (
                <li key={i} className="flex items-start gap-3 text-[0.95rem] font-semibold">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded bg-navy text-white">
                    <Check size={13} strokeWidth={3.5} />
                  </span>
                  {i}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href={link.plan} className="btn btn-primary">
                Für {chf(tp.price)} holen <ArrowRight size={18} strokeWidth={2.5} />
              </Link>
              <span className="text-sm font-semibold text-fg-dim">Einmalig, sofort freigeschaltet</span>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4">Vorschau: Montag</p>
            <PlanDayPreview day={plan[0]} />
          </div>
        </div>
      </section>

      {/* ANGEBOT */}
      <section id="angebot" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <span className="eyebrow">Angebot</span>
        <h2 className="heading mt-5 text-[clamp(2.6rem,5vw,3.9rem)]">Such dir aus, was du brauchst.</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <Offer
            href={link.plan}
            tone="navy"
            icon={<Dumbbell size={24} strokeWidth={2.25} />}
            title={tp.name}
            text={tp.tagline}
            price={tp.active ? chf(tp.price) : "Nicht verfügbar"}
            cta="Zum Plan"
          />
          <Offer
            href={link.nutrition}
            tone="ice"
            icon={<Salad size={24} strokeWidth={2.25} />}
            title={ep.name}
            text={ep.tagline}
            price={nutritionReady ? chf(ep.price) : "Demnächst"}
            cta={nutritionReady ? "Zum Plan" : "Mehr erfahren"}
            soon={!nutritionReady}
          />
          <Link
            href={link.book}
            className="pop group flex min-w-0 flex-col rounded-[var(--radius-card)] bg-accent p-6 text-white [--lip:var(--color-accent-deep)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="grid size-14 place-items-center rounded-lg bg-white/15">
                <Video size={24} strokeWidth={2.25} />
              </span>
              <span className="arrow-dot text-accent">
                <ArrowUpRight size={22} strokeWidth={2.5} />
              </span>
            </div>
            <p className="mt-7 text-xs font-extrabold tracking-[0.12em] text-white/75 uppercase">Live per Video</p>
            <h3 className="heading mt-2 text-4xl">1:1 mit Zajshoo</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-white/85">Technik, Plan, Fragen: Wir gehen durch, was dich weiterbringt.</p>
            <div className="mt-auto grid grid-cols-2 gap-2 pt-7">
              {([30, 60] as const).map((m) => (
                <span key={m} className="rounded-lg bg-black/15 px-4 py-3">
                  <span className="block text-xs font-bold tracking-wider text-white/80 uppercase">{m} Min.</span>
                  <span className="block text-lg font-black">{chf(m === 30 ? settings.coaching.price30 : settings.coaching.price60)}</span>
                </span>
              ))}
            </div>
          </Link>
        </div>
      </section>

      {/* SO LÄUFT COACHING */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="rounded-[1.25rem] bg-sand p-5 py-10 sm:p-12">
          <span className="eyebrow">Live-Coaching</span>
          <h2 className="heading mt-5 max-w-xl text-[clamp(2.4rem,4.6vw,3.6rem)]">Buchen dauert eine Minute.</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { t: "Tag anklicken", d: "Im Kalender auf einen freien Tag tippen. Alles, was frei ist, kannst du buchen.", icon: CalendarDays },
              {
                t: "Zeit wählen",
                d: online
                  ? "30 oder 60 Minuten, Uhrzeit, mit TWINT oder Karte bezahlen. Danach ist der Termin fix."
                  : "30 oder 60 Minuten und Uhrzeit wählen. Die Zahlungsangaben bekommst du per E-Mail.",
                icon: CreditCard,
              },
              { t: "Video-Call", d: "Den Link findest du vor dem Termin im Kundenbereich. Bring deine Fragen mit.", icon: Video },
            ].map((s, i) => (
              <li key={s.t} className="card relative overflow-hidden p-6">
                <span aria-hidden className="heading absolute -top-2 right-3 text-7xl text-sand-deep">0{i + 1}</span>
                <span className="relative grid size-12 place-items-center rounded-lg bg-navy text-white">
                  <s.icon size={22} strokeWidth={2.25} />
                </span>
                <h3 className="heading relative mt-5 text-2xl">{s.t}</h3>
                <p className="relative mt-2 leading-relaxed text-fg-muted">{s.d}</p>
              </li>
            ))}
          </ol>
          <Link href={link.book} className="btn btn-primary mt-9">
            Freie Termine ansehen <ArrowRight size={18} strokeWidth={2.5} />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 sm:px-6 sm:pb-24 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <span className="eyebrow">Fragen</span>
          <h2 className="heading mt-5 text-[clamp(2.4rem,4.6vw,3.6rem)]">Kurz erklärt.</h2>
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
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1.05rem] font-extrabold transition-colors hover:bg-bg sm:px-6 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sand transition-all group-open:rotate-45 group-open:bg-accent group-open:text-white">
                  <Plus aria-hidden size={18} strokeWidth={3} />
                </span>
              </summary>
              <p className="px-5 pb-5 leading-relaxed text-fg-muted sm:px-6">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[1.25rem] bg-accent px-6 py-12 text-white sm:px-12 sm:py-16">
          <span aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(-55deg,transparent_0_22px,rgb(0_0_0/0.07)_22px_44px)]" />
          <span aria-hidden className="absolute -right-10 bottom-8 hidden h-10 w-[24rem] -skew-x-[20deg] bg-navy md:block" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="heading text-[clamp(2.8rem,6vw,4.6rem)]">
                Bereit für <em>Montag?</em>
              </h2>
              <p className="mt-3 max-w-md text-lg font-medium text-white/90">Plan holen, Termin buchen, loslegen.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:mb-14">
              <Link href={link.plan} className="btn btn-light">
                Plan holen <ArrowRight size={18} strokeWidth={2.5} />
              </Link>
              <Link href={link.book} className="btn btn-dark">
                Coaching buchen <ArrowUpRight size={18} strokeWidth={2.5} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const TONES = {
  navy: "bg-navy text-white [--lip:var(--color-navy-deep)]",
  ice: "bg-ice text-fg [--lip:var(--color-ice-deep)]",
};
const ICON_BOX = { navy: "bg-white/12 text-white", ice: "bg-navy text-white" };

function Offer(props: {
  href: string;
  tone: keyof typeof TONES;
  icon: React.ReactNode;
  title: string;
  text: string;
  price: string;
  cta: string;
  soon?: boolean;
}) {
  return (
    <Link href={props.href} className={`pop group flex min-w-0 flex-col rounded-[var(--radius-card)] p-6 sm:p-7 ${TONES[props.tone]}`}>
      <div className="flex items-start justify-between gap-4">
        <span className={`grid size-14 place-items-center rounded-lg ${ICON_BOX[props.tone]}`}>{props.icon}</span>
        {props.soon ? (
          <span className="sticker bg-accent shadow-[0_3px_0_var(--color-accent-deep)]">Bald</span>
        ) : (
          <span className="arrow-dot">
            <ArrowUpRight size={22} strokeWidth={2.5} />
          </span>
        )}
      </div>
      <p className="mt-7 text-xs font-extrabold tracking-[0.12em] uppercase opacity-65">Plan</p>
      <h3 className="heading mt-2 text-4xl">{props.title}</h3>
      <p className="mt-3 text-[0.95rem] leading-relaxed opacity-80">{props.text}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-7">
        <span className="text-2xl font-black whitespace-nowrap">{props.price}</span>
        <span className="inline-flex items-center gap-1.5 text-sm font-extrabold tracking-wide whitespace-nowrap uppercase">
          {props.cta} <ArrowRight size={16} strokeWidth={2.5} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
