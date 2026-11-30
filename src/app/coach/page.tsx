import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Plus } from "lucide-react";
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

  return (
    <>
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl gap-12 px-4 pt-14 pb-20 sm:px-6 md:pt-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
        <div>
          <p className="label">Coach Zajshoo · Training &amp; Coaching</p>
          <h1 className="heading mt-5 text-[clamp(2.9rem,7vw,5.4rem)]">
            Trainiere mit Plan.
            <br />
            <span className="text-accent">Und mit Coach.</span>
          </h1>
          <p className="lead mt-6 max-w-xl">
            Zajshoos eigener 5-Tage-Split, jede Übung in der richtigen Reihenfolge. Und wenn du Feedback willst: Live-Coaching
            per Video, 30 oder 60 Minuten.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href={link.plan} className="btn btn-primary">
              Trainingsplan ansehen <ArrowRight size={18} />
            </Link>
            <Link href={link.book} className="btn btn-ghost">
              Coaching buchen
            </Link>
          </div>
          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-5">
            {[
              [String(trainingDays), "Trainingstage"],
              [String(distinctExercises), "Übungen"],
              ["30 / 60", "Min. Coaching"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd>
                  <span className="heading block text-4xl">{v}</span>
                  <span className="mt-1 block text-sm text-fg-dim">{l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <WeekSplit highlight={DAY_KEYS[weekdayOf(todayZurich())]} />
      </section>

      {/* DER PLAN */}
      <section id="plan" className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="label">Der Trainingsplan</p>
            <h2 className="heading mt-4 text-[clamp(2.3rem,5vw,3.6rem)]">Fünf Tage. Kein Rätselraten.</h2>
            <p className="lead mt-5">
              Jeder Tag hat seinen Fokus, jede Übung ihren Platz. Montag bis Freitag Gym, am Wochenende Pause. An jedem Trainingstag
              kannst du optional 30 Minuten Cardio dranhängen.
            </p>
            <ul className="mt-7 space-y-2.5">
              {productInfo.trainingsplan.includes.map((i) => (
                <li key={i} className="flex gap-3 text-[0.95rem]">
                  <Check size={18} className="mt-0.5 shrink-0 text-accent" /> {i}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex items-center gap-5">
              <Link href={link.plan} className="btn btn-dark">
                Für {chf(tp.price)} holen
              </Link>
              <span className="text-sm text-fg-dim">Einmalig, sofort freigeschaltet</span>
            </div>
          </div>
          <div>
            <p className="mb-3 text-sm text-fg-dim">Vorschau: Montag</p>
            <PlanDayPreview day={plan[0]} />
          </div>
        </div>
      </section>

      {/* ANGEBOT */}
      <section id="angebot" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label">Angebot</p>
            <h2 className="heading mt-4 text-[clamp(2.3rem,5vw,3.6rem)]">Such dir aus, was du brauchst.</h2>
          </div>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <Offer title={tp.name} text={tp.tagline} price={tp.active ? chf(tp.price) : "Nicht verfügbar"} href={link.plan} cta="Zum Trainingsplan" />
          <Offer
            title={ep.name}
            text={ep.tagline}
            price={nutritionReady ? chf(ep.price) : "Bald verfügbar"}
            href={link.nutrition}
            cta={nutritionReady ? "Zum Ernährungsplan" : "Mehr erfahren"}
            muted={!nutritionReady}
          />
          <article className="flex flex-col rounded-[var(--radius-card)] bg-fg p-7 text-bg">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Live-Coaching</p>
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-white">per Video</span>
            </div>
            <h3 className="heading mt-6 text-3xl">1:1 mit Zajshoo</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-bg/70">Technik, Plan, Fragen: Wir gehen durch, was dich weiterbringt.</p>
            <ul className="mt-6 divide-y divide-bg/15 border-y border-bg/15">
              <li className="flex items-baseline justify-between py-3">
                <span>30 Minuten</span>
                <span className="font-semibold">{chf(settings.coaching.price30)}</span>
              </li>
              <li className="flex items-baseline justify-between py-3">
                <span>60 Minuten</span>
                <span className="font-semibold">{chf(settings.coaching.price60)}</span>
              </li>
            </ul>
            <div className="mt-auto pt-7">
              <Link href={link.book} className="btn btn-primary w-full">
                Termin wählen <ArrowRight size={18} />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* SO LÄUFT COACHING */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="rounded-[calc(var(--radius-card)*1.4)] bg-sand p-7 sm:p-12">
          <p className="label">Live-Coaching</p>
          <h2 className="heading mt-4 max-w-xl text-[clamp(2.1rem,4.5vw,3.2rem)]">Buchen dauert eine Minute.</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              { t: "Termin wählen", d: "30 oder 60 Minuten, Tag und Uhrzeit. Alles, was im Kalender frei ist, kannst du buchen." },
              {
                t: "Bezahlen",
                d: online ? "Mit TWINT oder Karte, sicher über Stripe. Danach ist der Termin fix." : "Du bekommst die Zahlungsangaben per E-Mail, danach ist der Termin fix.",
              },
              { t: "Video-Call", d: "Den Link findest du vor dem Termin im Kundenbereich. Bring deine Fragen mit." },
            ].map((s, i) => (
              <li key={s.t}>
                <span className="grid size-9 place-items-center rounded-full bg-surface text-sm font-bold text-accent">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-fg-muted">{s.d}</p>
              </li>
            ))}
          </ol>
          <Link href={link.book} className="btn btn-dark mt-10">
            Freie Termine ansehen <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="label">Fragen</p>
            <h2 className="heading mt-4 text-[clamp(2.1rem,4.5vw,3.2rem)]">Kurz erklärt.</h2>
            <p className="mt-4 text-fg-muted">
              Noch etwas offen?{" "}
              <a className="font-medium text-fg underline underline-offset-4" href={`mailto:${site.contact.email}`}>
                Schreib uns
              </a>
              .
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[1.05rem] font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus aria-hidden size={20} className="shrink-0 text-fg-dim transition-transform group-open:rotate-45" />
                </summary>
                <p className="pb-5 leading-relaxed text-fg-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="flex flex-col gap-8 rounded-[calc(var(--radius-card)*1.4)] bg-accent px-7 py-12 text-white sm:px-12 md:flex-row md:items-center md:justify-between">
          <h2 className="heading text-[clamp(2.2rem,5vw,3.4rem)]">Bereit für Montag?</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={link.plan} className="btn btn-light">Trainingsplan holen</Link>
            <Link href={link.book} className="btn border border-white/50 text-white hover:border-white">
              Coaching buchen <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Offer(props: { title: string; text: string; price: string; href: string; cta: string; muted?: boolean }) {
  return (
    <article className="card flex flex-col p-7">
      <p className="text-sm font-semibold text-fg-dim">Plan</p>
      <h3 className="heading mt-6 text-3xl">{props.title}</h3>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-fg-muted">{props.text}</p>
      <div className="mt-auto pt-8">
        <p className={`text-2xl font-semibold ${props.muted ? "text-fg-dim" : ""}`}>{props.price}</p>
        <Link href={props.href} className="btn btn-ghost mt-5 w-full">
          {props.cta}
        </Link>
      </div>
    </article>
  );
}
