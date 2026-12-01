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

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <span className="sticker">Live per Video</span>
      <h1 className="heading mt-6 text-[clamp(2.5rem,6vw,4.4rem)]">Termin buchen</h1>
      <p className="lead mt-5 max-w-2xl">
        1:1 mit Zajshoo per Video-Call. 30 Minuten für {chf(settings.coaching.price30)} oder 60 Minuten für{" "}
        {chf(settings.coaching.price60)}. Freie Zeiten siehst du direkt im Kalender.
      </p>
      {search.abgebrochen ? (
        <div className="mt-6 max-w-2xl">
          <Notice tone="warn">Zahlung abgebrochen. Es wurde nichts belastet, der Termin ist wieder frei.</Notice>
        </div>
      ) : null}
      <div className="mt-12">
        {settings.coaching.active ? (
          <BookingFlow
            prices={{ 30: settings.coaching.price30, 60: settings.coaching.price60 }}
            user={user}
            online={stripeConfigured()}
            today={todayZurich()}
            horizonDays={settings.horizonDays}
          />
        ) : (
          <Notice>Coaching ist im Moment nicht buchbar. Schau bald wieder vorbei.</Notice>
        )}
      </div>
    </div>
  );
}
