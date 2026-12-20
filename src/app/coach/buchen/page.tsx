import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { Crown } from "@/components/Crown";
import { Notice } from "@/components/Notice";
import { getCurrentUser } from "@/lib/auth";
import { chf, getSettings } from "@/lib/settings";
import { stripeConfigured } from "@/lib/stripe";
import { todayZurich } from "@/lib/time";
import { TOPICS } from "@/lib/topics";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Live-Coaching buchen",
  description: "Live-Coaching mit Coach Zajshoo per Video-Call: Training, Trainingsplan oder Lifecoaching, 30 oder 60 Minuten, Termin selbst wählen, bezahlen in CHF.",
};

export default async function CoachingPage(props: PageProps<"/coach/buchen">) {
  const search = await props.searchParams;
  const [settings, user] = await Promise.all([getSettings(), getCurrentUser()]);
  const online = stripeConfigured();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <span className="sticker">Live per Video</span>
      <h1 className="heading mt-8 text-[clamp(3.2rem,7.5vw,5.8rem)]">
        Termin{" "}
        <em>
          <span className="relative inline-block">
            <Crown className="absolute -top-[0.5em] left-[0.04em] w-[0.78em] -rotate-[10deg] text-accent" />
            buchen.
          </span>
        </em>
      </h1>
      <p className="lead mt-4 max-w-2xl">Tipp auf einen freien Tag. Thema, Dauer und Uhrzeit wählst du direkt im Fenster.</p>
      {search.abgebrochen ? (
        <div className="mt-6 max-w-2xl">
          <Notice tone="warn">Zahlung abgebrochen. Es wurde nichts belastet, der Termin ist wieder frei.</Notice>
        </div>
      ) : null}

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        {settings.coaching.active ? (
          <BookingFlow
            prices={{ 30: settings.coaching.price30, 60: settings.coaching.price60 }}
            user={user}
            online={online}
            today={todayZurich()}
            horizonDays={settings.horizonDays}
          />
        ) : (
          <Notice>Coaching ist im Moment nicht buchbar. Schau bald wieder vorbei.</Notice>
        )}

        <aside className="space-y-4">
          <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-ink p-5 text-chalk sm:p-6">
            <span aria-hidden className="aura absolute -top-32 -right-32 size-72" />
            <p className="relative text-sm font-semibold text-chalk/55">1:1 per Video-Call</p>
            <ul className="relative mt-4 space-y-2">
              {([30, 60] as const).map((m) => (
                <li key={m} className="flex items-baseline justify-between rounded-xl bg-chalk/8 px-4 py-3">
                  <span className="heading text-[1.7rem]">{m} Min.</span>
                  <span className="text-lg font-bold">{chf(m === 30 ? settings.coaching.price30 : settings.coaching.price60)}</span>
                </li>
              ))}
            </ul>
            <p className="relative mt-5 text-sm font-semibold text-chalk/55">Wofür du buchen kannst</p>
            <ul className="relative mt-3 flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <li key={t.id} className="rounded-full border border-chalk/20 px-3 py-1 text-sm font-medium">
                  {t.label}
                </li>
              ))}
            </ul>
          </div>
          <ol className="card space-y-3 p-5 text-[0.95rem] font-semibold">
            {["Freien Tag antippen", "Thema, Dauer und Uhrzeit wählen", online ? "Bezahlen, fertig" : "Anfragen, Zahlungsinfos per Mail"].map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-ink">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
