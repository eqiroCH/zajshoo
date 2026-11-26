import Link from "next/link";
import { ArrowRight, Check, Video, CalendarDays, CreditCard } from "lucide-react";
import { Ticker } from "@/components/Ticker";
import { WeekSplit } from "@/components/WeekSplit";
import { PlanDayPreview } from "@/components/PlanDay";
import { chf, getSettings, productInfo } from "@/lib/settings";
import { distinctExercises, plan } from "@/lib/plan";
import { productFile } from "@/lib/files";
import { stripeConfigured } from "@/lib/stripe";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [settings, nutritionFile] = await Promise.all([getSettings(), productFile("ernaehrungsplan")]);
  const tp = settings.products.trainingsplan;
  const ep = settings.products.ernaehrungsplan;
  const nutritionReady = ep.active && !!nutritionFile;
  const trainingDays = plan.filter((d) => !d.rest).length;
  const online = stripeConfigured();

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
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(60% 55% at 85% 10%, rgba(229,20,27,.28), transparent 70%), repeating-linear-gradient(-58deg, transparent 0 46px, rgba(255,255,255,.025) 46px 48px)",
          }}
        />
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:pt-24">
          <p className="eyebrow">Training &amp; Coaching · Online</p>
          <h1 className="mt-5">
            <span className="display block text-[clamp(2.6rem,9vw,6.5rem)] text-smoke">Coach</span>
            <span className="display -mt-[0.06em] block text-[clamp(5rem,25vw,21rem)] text-chalk">Zajshoo</span>
          </h1>
          <p className="display tape mt-2 text-[clamp(1.4rem,4.2vw,2.6rem)]">Klarer Plan. Echte Betreuung.</p>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <p className="max-w-xl text-lg leading-relaxed text-smoke">
              Zajshoos eigener 5-Tage-Split mit jeder Übung in der richtigen Reihenfolge. Und wenn du willst, dass jemand
              draufschaut: Live-Coaching per Video, 30 oder 60 Minuten.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <Link href="/shop/trainingsplan" className="btn btn-primary">
                Trainingsplan holen <ArrowRight size={18} />
              </Link>
              <Link href="/coaching" className="btn btn-ghost">
                Coaching buchen
              </Link>
            </div>
          </div>
          <dl className="mt-14 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
            {[
              [String(trainingDays), "Trainingstage"],
              [String(distinctExercises), "Übungen"],
              ["30/60", "Min. Coaching"],
              ["CHF", online ? "TWINT & Karte" : "Preise"],
            ].map(([v, l]) => (
              <div key={l} className="bg-ink px-4 py-5">
                <dt className="sr-only">{l}</dt>
                <dd>
                  <span className="display block text-4xl text-chalk sm:text-5xl">{v}</span>
                  <span className="mt-1 block text-xs font-semibold tracking-widest text-ash uppercase">{l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Ticker />

      {/* DER PLAN */}
      <section id="plan" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow">Der Trainingsplan</p>
            <h2 className="display mt-3 text-[clamp(3rem,8vw,6rem)]">
              Fünf Tage.
              <br />
              <span className="text-flare">Kein Rätselraten.</span>
            </h2>
          </div>
          <p className="max-w-lg text-smoke lg:justify-self-end">
            Jeder Tag hat seinen Fokus, jede Übung ihren Platz. Montag bis Freitag Gym, am Wochenende Pause. An jedem
            Trainingstag kannst du optional 30 Minuten Cardio dranhängen.
          </p>
        </div>
        <div className="mt-12">
          <WeekSplit />
        </div>
        <div className="mt-14 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div>
            <p className="mb-4 text-sm font-semibold text-smoke">Vorschau: So sieht ein Trainingstag aus</p>
            <PlanDayPreview day={plan[0]} />
          </div>
          <div className="card p-6 sm:p-8 lg:sticky lg:top-24">
            <p className="eyebrow">Sofort freigeschaltet</p>
            <h3 className="display mt-3 text-4xl">{tp.name}</h3>
            <p className="mt-3 text-smoke">{tp.tagline}</p>
            <ul className="mt-6 space-y-2.5">
              {productInfo.trainingsplan.includes.map((i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <Check size={18} className="mt-0.5 shrink-0 text-flare" /> {i}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-6">
              <span className="display text-5xl">{chf(tp.price)}</span>
              <Link href="/shop/trainingsplan" className="btn btn-primary">
                Holen <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ANGEBOTE */}
      <section id="angebot" className="border-t border-line bg-coal">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="eyebrow">Angebot</p>
          <h2 className="display mt-3 text-[clamp(3rem,8vw,6rem)]">Such dir aus, was du brauchst.</h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <OfferCard
              tag="Plan"
              title={tp.name}
              text={tp.tagline}
              price={chf(tp.price)}
              href="/shop/trainingsplan"
              cta="Zum Trainingsplan"
              available={tp.active}
            />
            <OfferCard
              tag="Plan"
              title={ep.name}
              text={ep.tagline}
              price={nutritionReady ? chf(ep.price) : "Bald verfügbar"}
              href="/shop/ernaehrungsplan"
              cta={nutritionReady ? "Zum Ernährungsplan" : "Mehr erfahren"}
              available
            />
            <article className="relative flex flex-col border border-blood bg-ink p-6 sm:p-8">
              <span className="absolute -top-3 left-6 bg-blood px-2 py-0.5 text-xs font-bold tracking-widest text-white uppercase">
                Live
              </span>
              <h3 className="display text-4xl">Live-Coaching</h3>
              <p className="mt-3 text-smoke">Per Video-Call. Technik, Plan, Fragen: Wir gehen durch, was dich weiterbringt.</p>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                <li className="flex items-baseline justify-between py-3">
                  <span className="font-semibold">30 Minuten</span>
                  <span className="display text-3xl">{chf(settings.coaching.price30)}</span>
                </li>
                <li className="flex items-baseline justify-between py-3">
                  <span className="font-semibold">60 Minuten</span>
                  <span className="display text-3xl">{chf(settings.coaching.price60)}</span>
                </li>
              </ul>
              <div className="mt-auto pt-8">
                <Link href="/coaching" className="btn btn-primary w-full">
                  Termin wählen <ArrowRight size={18} />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SO LÄUFT COACHING */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Live-Coaching</p>
            <h2 className="display mt-3 text-[clamp(3rem,8vw,6rem)]">So läuft&apos;s.</h2>
            <p className="mt-5 max-w-sm text-smoke">
              Du buchst selbst, ohne Hin und Her per Nachricht. Freie Zeiten siehst du direkt im Kalender.
            </p>
          </div>
          <ol className="grid gap-px border border-line bg-line">
            {[
              { icon: CalendarDays, t: "Termin wählen", d: "30 oder 60 Minuten, Tag und Uhrzeit – alles, was frei ist, kannst du buchen." },
              { icon: CreditCard, t: "Bezahlen", d: online ? "Mit TWINT oder Karte, sicher über Stripe. Danach ist der Termin fix." : "Du bekommst die Zahlungsangaben per E-Mail, danach ist der Termin fix." },
              { icon: Video, t: "Video-Call", d: "Den Link findest du vor dem Termin im Kundenbereich. Bring deine Fragen mit." },
            ].map((s, i) => (
              <li key={s.t} className="flex gap-5 bg-ink p-6 sm:p-8">
                <span className="display text-6xl text-blood tabular-nums">0{i + 1}</span>
                <div>
                  <h3 className="flex items-center gap-2 text-xl font-bold">
                    <s.icon size={20} className="text-smoke" /> {s.t}
                  </h3>
                  <p className="mt-2 text-smoke">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="eyebrow">Fragen</p>
          <h2 className="display mt-3 text-[clamp(3rem,8vw,5.5rem)]">Kurz erklärt.</h2>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="display text-3xl text-flare transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 leading-relaxed text-smoke">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blood">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-end md:justify-between">
          <h2 className="display text-[clamp(3.4rem,11vw,8rem)] text-white">Bereit?<br />Dann los.</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/shop/trainingsplan" className="btn btn-light">Trainingsplan holen</Link>
            <Link href="/coaching" className="btn border border-white/60 text-white hover:border-white">Coaching buchen</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function OfferCard(props: {
  tag: string;
  title: string;
  text: string;
  price: string;
  href: string;
  cta: string;
  available: boolean;
}) {
  return (
    <article className="flex flex-col border border-line bg-ink p-6 sm:p-8">
      <p className="text-xs font-bold tracking-widest text-ash uppercase">{props.tag}</p>
      <h3 className="display mt-2 text-4xl">{props.title}</h3>
      <p className="mt-3 text-smoke">{props.text}</p>
      <div className="mt-auto pt-8">
        <p className="display text-4xl">{props.available ? props.price : "Nicht verfügbar"}</p>
        <Link href={props.href} className="btn btn-ghost mt-6 w-full">
          {props.cta}
        </Link>
      </div>
    </article>
  );
}
