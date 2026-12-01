import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fulfilCheckoutSession } from "@/lib/fulfil";
import { getStripe } from "@/lib/stripe";
import { formatDateLong } from "@/lib/time";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Danke!", robots: { index: false } };

export default async function SuccessPage(props: PageProps<"/checkout/erfolg">) {
  const { session_id } = await props.searchParams;
  const stripe = getStripe();
  let result: Awaited<ReturnType<typeof fulfilCheckoutSession>> = null;
  let processing = false;

  if (stripe && typeof session_id === "string" && session_id.startsWith("cs_")) {
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      result = await fulfilCheckoutSession(session);
      processing = !result && session.status === "complete";
    } catch (err) {
      console.error("[checkout/erfolg]", err);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-28">
      <span className="sticker">{result ? "Zahlung erhalten 🎉" : "Fast fertig"}</span>
      <h1 className="heading mt-6 text-[clamp(3rem,10vw,6rem)]">
        {result ? "Danke!" : processing ? "Wird verarbeitet." : "Hm."}
      </h1>
      <div className="mt-6 max-w-xl text-lg text-fg-muted">
        {result?.kind === "order" ? (
          <p>{result.order.productName} ist jetzt in deinem Kundenbereich freigeschaltet. Eine Bestätigung ist per E-Mail unterwegs.</p>
        ) : result?.kind === "booking" && result.booking.status === "confirmed" ? (
          <p>
            Dein Coaching am {formatDateLong(result.booking.date)} um {result.booking.time} Uhr ist bestätigt. Den Link zum Video-Call
            findest du vor dem Termin im Kundenbereich.
          </p>
        ) : result?.kind === "booking" ? (
          <p>Deine Zahlung ist eingegangen, die Reservierung war aber schon abgelaufen. Zajshoo meldet sich bei dir.</p>
        ) : processing ? (
          <p>Deine Zahlung wird noch bestätigt, das dauert meist nur einen Moment. Schau gleich in deinem Kundenbereich nach.</p>
        ) : (
          <p>Wir konnten diese Zahlung nicht zuordnen. Schau in deinem Kundenbereich nach. Wenn etwas fehlt, melde dich bei uns.</p>
        )}
      </div>
      <Link href={result?.kind === "order" && result.order.slug === "trainingsplan" ? "/konto/trainingsplan" : "/konto"} className="btn btn-primary mt-10">
        {result?.kind === "order" && result.order.slug === "trainingsplan" ? "Plan öffnen" : "Zum Kundenbereich"} <ArrowRight size={18} />
      </Link>
    </div>
  );
}
