import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Download, Video } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Notice } from "@/components/Notice";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { productFile } from "@/lib/files";
import { bookingLabel, bookingsOf, ordersOf, splitByTime } from "@/lib/records";
import { chf, getSettings, PRODUCT_SLUGS } from "@/lib/settings";
import { formatDateLong } from "@/lib/time";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kundenbereich", robots: { index: false } };

export default async function KontoPage(props: PageProps<"/konto">) {
  const search = await props.searchParams;
  const user = await getCurrentUser();

  if (!user) {
    const next = safeNext(search.weiter);
    return (
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_28rem]">
        <div>
          <p className="eyebrow">Kundenbereich</p>
          <h1 className="display mt-3 text-[clamp(3.2rem,9vw,6.5rem)]">Dein Konto.</h1>
          <p className="mt-5 max-w-md text-lg text-smoke">
            Hier findest du deine gekauften Pläne und deine Coaching-Termine. Ein Konto brauchst du für jeden Kauf und jede Buchung.
          </p>
          {next !== "/konto" ? (
            <div className="mt-8 max-w-md">
              <Notice>Melde dich an oder erstelle ein Konto. Danach geht es direkt weiter.</Notice>
            </div>
          ) : null}
        </div>
        <AuthForm next={next} initialMode={search.modus === "registrieren" ? "register" : "login"} />
      </div>
    );
  }

  const [settings, orders, bookings, files] = await Promise.all([
    getSettings(),
    ordersOf(user.email),
    bookingsOf(user.email),
    Promise.all(PRODUCT_SLUGS.map((s) => productFile(s))),
  ]);
  const fileOf = Object.fromEntries(PRODUCT_SLUGS.map((s, i) => [s, files[i]]));
  const paid = orders.filter((o) => o.status === "paid");
  const pending = orders.filter((o) => o.status === "pending" && o.method === "manual");
  const { upcoming, past } = splitByTime(bookings);
  const ownsPlan = paid.some((o) => o.slug === "trainingsplan");

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Kundenbereich</p>
          <h1 className="display mt-3 text-[clamp(3rem,8vw,5.5rem)]">Hey {user.name.split(" ")[0]}.</h1>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-8 space-y-3">
        {search.bestellt ? (
          <Notice tone="ok">Danke für deine Bestellung! {settings.manualPaymentNote}</Notice>
        ) : null}
        {search.gebucht ? (
          <Notice tone="ok">Dein Wunschtermin ist reserviert. Du bekommst die Zahlungsangaben per E-Mail. Sobald die Zahlung da ist, wird der Termin bestätigt.</Notice>
        ) : null}
      </div>

      <section className="mt-12">
        <h2 className="text-sm font-bold tracking-widest text-ash uppercase">Meine Pläne</h2>
        {paid.length === 0 && pending.length === 0 ? (
          <div className="card mt-4 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-smoke">Du hast noch keinen Plan gekauft.</p>
            <Link href="/shop/trainingsplan" className="btn btn-primary">Trainingsplan ansehen <ArrowRight size={18} /></Link>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {paid.map((o) => (
              <li key={o.id} className="card flex flex-col p-6">
                <p className="text-xs font-bold tracking-widest text-ok uppercase">Freigeschaltet</p>
                <h3 className="display mt-2 text-3xl">{o.productName}</h3>
                <div className="mt-6 flex flex-wrap gap-3">
                  {o.slug === "trainingsplan" ? (
                    <Link href="/konto/plan" className="btn btn-primary">Plan öffnen <ArrowRight size={18} /></Link>
                  ) : null}
                  {fileOf[o.slug] ? (
                    <a href={`/api/download/${o.slug}`} className="btn btn-ghost"><Download size={18} /> PDF</a>
                  ) : o.slug !== "trainingsplan" ? (
                    <p className="text-sm text-smoke">Das PDF wird gerade vorbereitet.</p>
                  ) : null}
                </div>
              </li>
            ))}
            {pending.map((o) => (
              <li key={o.id} className="card flex flex-col p-6">
                <p className="text-xs font-bold tracking-widest text-warn uppercase">Zahlung offen</p>
                <h3 className="display mt-2 text-3xl">{o.productName}</h3>
                <p className="mt-3 text-sm text-smoke">{chf(o.price)} · wird nach Zahlungseingang freigeschaltet.</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-bold tracking-widest text-ash uppercase">Meine Termine</h2>
          <Link href="/coaching" className="text-sm font-semibold text-flare hover:underline">Neuen Termin buchen</Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="card mt-4 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-smoke">Keine anstehenden Termine.</p>
            <Link href="/coaching" className="btn btn-ghost">Coaching buchen</Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {upcoming.map((b) => (
              <li key={b.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <p className={`text-xs font-bold tracking-widest uppercase ${b.status === "confirmed" ? "text-ok" : "text-warn"}`}>
                    {bookingLabel(b)}
                  </p>
                  <p className="mt-1 text-lg font-bold">
                    {formatDateLong(b.date)}, {b.time} Uhr
                  </p>
                  <p className="text-sm text-smoke">{b.duration} Minuten Live-Coaching · {chf(b.price)}</p>
                </div>
                {b.status === "confirmed" && b.meetingLink ? (
                  <a href={b.meetingLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    <Video size={18} /> Zum Video-Call
                  </a>
                ) : b.status === "confirmed" ? (
                  <p className="text-sm text-smoke sm:max-w-56 sm:text-right">Den Link zum Video-Call bekommst du vor dem Termin.</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {past.length ? (
          <details className="mt-6">
            <summary className="cursor-pointer text-sm text-smoke hover:text-chalk">Vergangene Termine ({past.length})</summary>
            <ul className="mt-3 space-y-1 text-sm text-ash">
              {past.map((b) => (
                <li key={b.id}>{formatDateLong(b.date)}, {b.time} Uhr · {b.duration} Min.</li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      {!ownsPlan ? (
        <section className="mt-14 border border-blood p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <p className="text-lg font-semibold">{settings.products.trainingsplan.name} für {chf(settings.products.trainingsplan.price)}</p>
          <Link href="/shop/trainingsplan" className="btn btn-primary mt-4 sm:mt-0">Ansehen</Link>
        </section>
      ) : null}
    </div>
  );
}
