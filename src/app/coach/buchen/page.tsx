import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { Notice } from "@/components/Notice";
import { getCurrentUser } from "@/lib/auth";
import { chf, getSettings } from "@/lib/settings";
import { stripeConfigured } from "@/lib/stripe";
import { todayZurich } from "@/lib/time";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Live-Coaching buchen",
  description: "Live-Coaching mit Coach Zajshoo per Video-Call: 30 oder 60 Minuten, Termin selbst wählen, bezahlen in CHF.",
};

export default async function CoachingPage(props: PageProps<"/coach/buchen">) {
  const search = await props.searchParams;
  const [settings, user] = await Promise.all([getSettings(), getCurrentUser()]);
  const online = stripeConfigured();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <span className="sticker">Live per Video</span>
      <h1 className="heading mt-6 text-[clamp(3rem,7.5vw,5.6rem)]">
        Termin <em className="text-accent">buchen.</em>
      </h1>
      <p className="lead mt-4 max-w-2xl">Tipp auf einen freien Tag. Dauer und Uhrzeit wählst du direkt im Fenster, fertig.</p>
      {search.abgebrochen ? (
        <div className="mt-6 max-w-2xl">
          <Notice tone="warn">Zahlung abgebrochen. Es wurde nichts belastet, der Termin ist wieder frei.</Notice>
        </div>
      ) : null}

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_19rem] lg:items-start">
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
          <div className="rounded-[var(--radius-card)] bg-navy p-5 text-white">
            <p className="eyebrow text-white">Preise</p>
            <ul className="mt-4 space-y-2">
              {([30, 60] as const).map((m) => (
                <li key={m} className="flex items-baseline justify-between rounded-lg bg-white/8 px-4 py-3">
                  <span className="heading text-2xl">{m} Min.</span>
                  <span className="text-lg font-black text-white">{chf(m === 30 ? settings.coaching.price30 : settings.coaching.price60)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-white/65">1:1 per Video-Call. Den Link findest du vor dem Termin im Kundenbereich.</p>
          </div>
          <ol className="card space-y-3 p-5 text-sm font-semibold">
            {["Freien Tag antippen", "Dauer und Uhrzeit wählen", online ? "Bezahlen, fertig" : "Anfragen, Zahlungsinfos per Mail"].map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-navy text-xs font-black text-white">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
