import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus, Video, Zap } from "lucide-react";
import { Burst } from "@/components/Burst";
import { Crown } from "@/components/Crown";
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
      a: "Du tippst im Kalender auf einen freien Tag und wählst, worum es gehen soll: Training, Trainingsplan, Lifecoaching oder etwas anderes. Dann 30 oder 60 Minuten und eine Uhrzeit. Das Coaching läuft per Video-Call, den Link findest du vor dem Termin im Kundenbereich und per E-Mail.",
    },
    {
      q: "Was heisst Lifecoaching?",
      a: "Ein 1:1-Gespräch über das, was dich ausserhalb vom Gym beschäftigt: Ziele, Mindset, Alltag. Du bringst das Thema mit.",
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
      btn: "btn-dark",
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
      text: "1:1 mit Zajshoo per Video. Beim Buchen wählst du, worum es gehen soll.",
      price: chf(settings.coaching.price30),
      unit: "30 Min.",
      points: ["Training, Trainingsplan oder Lifecoaching", `60 Min. für ${chf(settings.coaching.price60)}`, "Termin selbst im Kalender wählen"],
      href: link.book,
      cta: "Termin wählen",
      btn: "btn-primary",
      dark: true,
    },
  ];

  const steps = [
    { t: "Tag antippen", d: "Im Kalender auf einen freien Tag tippen. Alles, was frei ist, kannst du buchen." },
    {
      t: "Thema und Zeit",
      d: online
        ? "Training, Trainingsplan oder Lifecoaching, dazu 30 oder 60 Minuten und die Uhrzeit. Mit TWINT oder Karte bezahlen, dann ist der Termin fix."
        : "Training, Trainingsplan oder Lifecoaching, dazu 30 oder 60 Minuten und die Uhrzeit. Die Zahlungsangaben bekommst du per E-Mail.",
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
      {/* HERO: Tinte wie die Wand mit der Kreide-Krone, dazu die Aura aus dem Sonnenuntergang */}
      <section className="px-3 pt-4 sm:px-5">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-ink text-chalk">
          <span aria-hidden className="aura absolute -right-48 -bottom-[26rem] size-[56rem]" />
          <div className="relative grid gap-14 px-5 pt-12 pb-14 sm:px-10 md:pt-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10 lg:px-14 lg:pb-16">
            <div className="min-w-0">
              <span className="sticker">
                <Zap size={14} strokeWidth={3} /> Zajshoos eigener 5-Tage-Split
              </span>
              <h1 className="heading mt-9 text-[clamp(3.4rem,8.2vw,6.8rem)]">
                Trainiere mit Plan.
                <br />
                <em>
                  Und mit{" "}
                  <span className="relative inline-block">
                    <Crown className="absolute -top-[0.5em] left-[0.02em] w-[0.8em] -rotate-[10deg] text-accent" />
                    Coach.
                  </span>
                </em>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-chalk/70">
                Jede Übung in der richtigen Reihenfolge, Montag bis Freitag. Dazu 1:1 per Video: Training, Plan oder Lifecoaching.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href={link.plan} className="btn btn-primary">
                  Trainingsplan holen <ArrowRight size={18} strokeWidth={2.5} />
                </Link>
                <Link href={link.book} className="btn btn-outline">
                  <Video size={18} strokeWidth={2.25} /> Coaching buchen
                </Link>
              </div>
              <dl className="mt-11 flex max-w-md divide-x divide-chalk/15 border-y border-chalk/15">
                {stats.map((s) => (
                  <div key={s.l} className="min-w-0 flex-1 px-3 py-3.5 first:pl-0 sm:px-4">
                    <dt className="sr-only">{s.l}</dt>
                    <dd>
                      <span className="heading block text-[2.2rem] tabular-nums sm:text-5xl">{s.v}</span>
                      <span className="mt-1.5 block text-[0.85rem] font-medium text-chalk/55 sm:text-sm">{s.l}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="relative">
              <WeekSplit highlight={DAY_KEYS[weekdayOf(todayZurich())]} showCount={false} />
              {tp.active ? (
                <Link
                  href={link.plan}
                  aria-label={`Trainingsplan für ${chf(tp.price)}`}
                  className="absolute -top-14 -right-2 transition-transform hover:-rotate-6 sm:-right-6"
                >
                  <Burst>
                    Plan
                    <br />
                    {chf(tp.price)}
                  </Burst>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* DER PLAN */}
      <section id="plan" className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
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
            <ul className="crown-list mt-7 space-y-2.5">
              {productInfo.trainingsplan.includes.map((i) => (
                <li key={i} className="text-[1rem] font-semibold">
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
            <li
              key={o.name}
              className={`relative flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] p-6 sm:p-7 ${
                o.dark ? "bg-ink text-chalk shadow-deep" : "card"
              }`}
            >
              {o.dark ? <span aria-hidden className="aura absolute -top-40 -right-40 size-[24rem]" /> : null}
              <h3 className="heading relative text-[2.1rem]">{o.name}</h3>
              <p className={`relative mt-3 text-[0.98rem] leading-relaxed ${o.dark ? "text-chalk/70" : "text-fg-muted"}`}>{o.text}</p>
              <p className="relative mt-7 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className={`heading tabular-nums ${o.unit ? "text-5xl" : "text-4xl"}`}>{o.price}</span>
                {o.unit ? <span className={`text-sm font-semibold ${o.dark ? "text-chalk/55" : "text-fg-dim"}`}>{o.unit}</span> : null}
              </p>
              <ul className={`crown-list relative mt-6 space-y-2.5 border-t pt-6 ${o.dark ? "border-chalk/15" : "border-line"}`}>
                {o.points.map((pt) => (
                  <li key={pt} className="text-[0.98rem] font-semibold">
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="relative mt-auto pt-8">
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
        <div className="grid gap-x-16 gap-y-10 rounded-[2rem] bg-glow p-5 py-10 sm:p-12 lg:grid-cols-[1fr_1.35fr] lg:grid-rows-[auto_1fr]">
          <div>
            <span className="eyebrow">Live-Coaching</span>
            <h2 className="heading mt-5 max-w-md text-[clamp(2.4rem,4.6vw,3.6rem)]">Buchen dauert eine Minute.</h2>
          </div>
          <ol className="border-t-2 border-glow-deep lg:row-span-2">
            {steps.map((st, i) => (
              <li key={st.t} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-b-2 border-glow-deep py-6 sm:grid-cols-[5.5rem_1fr] sm:gap-x-6 sm:py-8">
                <span aria-hidden className="heading text-[4rem] leading-[0.82] text-accent-ink tabular-nums sm:text-[5.5rem]">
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
            <Link href={link.book} className="btn btn-dark">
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
        <div className="relative overflow-hidden rounded-[2rem] bg-accent px-6 py-12 text-ink sm:px-12 sm:py-16">
          <span aria-hidden className="stripes absolute inset-0" />
          <Crown className="absolute -right-6 -bottom-10 hidden w-[22rem] rotate-[-10deg] text-ink/12 md:block" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="heading text-[clamp(2.8rem,6vw,4.8rem)]">Bereit für Montag?</h2>
              <p className="mt-3 max-w-md text-lg font-medium text-ink/80">Plan holen, Termin buchen, loslegen.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={link.plan} className="btn btn-dark">
                Plan holen <ArrowRight size={18} strokeWidth={2.5} />
              </Link>
              <Link href={link.book} className="btn btn-light">
                Coaching buchen <ArrowUpRight size={18} strokeWidth={2.5} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
