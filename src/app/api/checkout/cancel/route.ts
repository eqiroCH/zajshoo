import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isId } from "@/lib/ids";
import { cancelBooking, getBooking } from "@/lib/records";
import { getStripe } from "@/lib/stripe";
import { absoluteHref } from "@/lib/site-server";

export const dynamic = "force-dynamic";

/** Rücksprung von Stripe bei «Abbrechen»: Reservierung sofort freigeben. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("booking");
  const user = await getCurrentUser();
  if (user && isId(id)) {
    const booking = await getBooking(id);
    if (booking && booking.email === user.email && booking.status === "pending" && booking.method === "stripe") {
      const stripe = getStripe();
      if (stripe && booking.stripeSessionId) {
        try {
          const session = await stripe.checkout.sessions.retrieve(booking.stripeSessionId);
          if (session.status === "open") await stripe.checkout.sessions.expire(session.id);
        } catch (err) {
          console.error("[checkout/cancel]", err);
        }
      }
      const fresh = await getBooking(id);
      if (fresh && fresh.status === "pending") await cancelBooking(fresh);
    }
  }
  return NextResponse.redirect(absoluteHref(req, "coach", "/buchen?abgebrochen=1"), 303);
}
