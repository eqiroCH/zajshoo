import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Plus, Video, Zap } from "lucide-react";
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

  const offers = [
    {
      name: tp.name,
      text: tp.tagline,
      price: tp.active ? chf(tp.price) : "Nicht verfügbar",
      unit: tp.active ? "einmalig" : "",
      points: ["Sofort im Kundenbereich freigeschaltet", "Als Plan zum Abhaken und als PDF", "Dauerhafter Zugriff"],
      href: link.plan,
      cta: "Zum Plan",
      btn: "btn-primary",
    },
    {
      name: ep.name,
      text: ep.tagline,
      price: nutritionReady ? chf(ep.price) : "Demnächst",
      unit: nutritionReady ? "einmalig" : "",
      points: productInfo.ernaehrungsplan.includes,
      href: link.nutrition,
      cta: nutritionReady ? "Zum Plan" : "Mehr erfahren",
      btn: "btn-ghost",
    },
    {
      name: "Live-Coaching",
      text: "1:1 mit Zajshoo per Video. Technik, Plan, Fragen: Wir gehen durch, was dich weiterbringt.",
      price: chf(settings.coaching.price30),
      unit: "30 Min.",
      points: [`60 Min. für ${chf(settings.coaching.price60)}`, "Termin selbst im Kalender wählen", "Link zum Video-Call im Kundenbereich"],
      href: link.book,
      cta: "Termin wählen",
      btn: "btn-dark",
    },
  ];

  const steps = [
    { t: "Tag anklicken", d: "Im Kalender auf einen freien Tag tippen. Alles, was frei ist, kannst du buchen." },
    {
      t: "Zeit wählen",
      d: online
        ? "30 oder 60 Minuten, Uhrzeit, mit TWINT oder Karte bezahlen. Danach ist der Termin fix."
        : "30 oder 60 Minuten und Uhrzeit wählen. Die Zahlungsangaben bekommst du per E-Mail.",
    },
    { t: "Video-Call", d: "Den Link findest du vor dem Termin im Kundenbereich. Bring deine Fragen mit." },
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
            Jede Übung in der richtigen Reihenfolge, Montag bis Freitag. Dazu Feedback live per Video.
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
                  <span className="heading block text-[2.1rem] tabular-nums sm:text-5xl">{s.v}</span>
                  <span className="mt-1 block text-[0.8rem] font-bold text-fg-dim sm:text-sm">{s.l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative">
          <WeekSplit highlight={DAY_KEYS[weekdayOf(todayZurich())]} dark showCount={false} />
          {tp.active ? (
            <Link
              href={link.plan}
              aria-label={`Trainingsplan für ${chf(tp.price)}`}
              className="absolute -top-14 -right-2 transition-transform hover:-rotate-6 sm:-right-8"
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
            <PlanDayPreview day={plan[0]} mobileBlocks={2} />
          </div>
        </div>
      </section>

      {/* ANGEBOT: drei ruhige Karten, Farbe nur im Knopf */}
      <section id="angebot" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <h2 className="heading text-[clamp(2.6rem,5vw,3.9rem)]">Such dir aus, was du brauchst.</h2>
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {offers.map((o) => (
            <li key={o.name} className="card flex min-w-0 flex-col p-6 sm:p-7">
              <h3 className="heading text-[2rem]">{o.name}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-fg-muted">{o.text}</p>
              <p className="mt-7 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className={`heading tabular-nums ${o.unit ? "text-5xl" : "text-4xl"}`}>{o.price}</span>
                {o.unit ? <span className="text-sm font-bold text-fg-dim">{o.unit}</span> : null}
              </p>
              <ul className="mt-6 space-y-2.5 border-t-2 border-line pt-6">
                {o.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-3 text-[0.95rem] font-semibold">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded bg-navy text-white">
                      <Check size={13} strokeWidth={3.5} />
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <Link href={o.href} className={`btn ${o.btn} w-full`}>
                  {o.cta} <ArrowRight size={18} strokeWidth={2.5} />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* SO LÄUFT COACHING: grosse Ziffern als Liste */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="grid gap-x-16 gap-y-10 rounded-[1.25rem] bg-sand p-5 py-10 sm:p-12 lg:grid-cols-[1fr_1.35fr] lg:grid-rows-[auto_1fr]">
          <div>
            <span className="eyebrow">Live-Coaching</span>
            <h2 className="heading mt-5 max-w-md text-[clamp(2.4rem,4.6vw,3.6rem)]">Buchen dauert eine Minute.</h2>
          </div>
          <ol className="border-t-2 border-sand-deep lg:row-span-2">
            {steps.map((st, i) => (
              <li key={st.t} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-b-2 border-sand-deep py-6 sm:grid-cols-[5.5rem_1fr] sm:gap-x-6 sm:py-8">
                <span aria-hidden className="heading text-[4rem] leading-[0.82] text-accent tabular-nums sm:text-[5.5rem]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="heading text-2xl sm:text-3xl">{st.t}</h3>
                  <p className="mt-2 leading-relaxed text-fg-muted">{st.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="lg:col-start-1 lg:row-start-2">
            <Link href={link.book} className="btn btn-primary">
              Freie Termine ansehen <ArrowRight size={18} strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ: Trennlinien statt Kästen */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-20 sm:px-6 sm:pb-24 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="heading text-[clamp(2.4rem,4.6vw,3.6rem)]">Kurz erklärt.</h2>
          <p className="mt-4 text-fg-muted">
            Noch etwas offen?{" "}
            <a className="link" href={`mailto:${site.contact.email}`}>
              Schreib uns
            </a>
          </p>
        </div>
        <div className="border-t-2 border-line-strong">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b-2 border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.1rem] font-extrabold transition-colors hover:text-accent-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus aria-hidden size={22} strokeWidth={2.75} className="shrink-0 text-accent transition-transform duration-200 ease-snap group-open:rotate-45" />
              </summary>
              <p className="max-w-[60ch] pb-6 leading-relaxed text-fg-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[1.25rem] bg-accent px-6 py-12 text-white sm:px-12 sm:py-16">
          <span aria-hidden className="stripes absolute inset-0" />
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
