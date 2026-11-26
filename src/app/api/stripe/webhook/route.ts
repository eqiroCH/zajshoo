import type Stripe from "stripe";
import { fulfilCheckoutSession } from "@/lib/fulfil";
import { cancelBooking, getBooking, getOrder, saveOrder } from "@/lib/records";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return new Response("Stripe nicht konfiguriert", { status: 501 });

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Ungültige Signatur", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await fulfilCheckoutSession(event.data.object);
      break;
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const s = event.data.object;
      const id = s.metadata?.id;
      if (!id) break;
      if (s.metadata?.kind === "booking") {
        const b = await getBooking(id);
        if (b && b.status === "pending" && b.stripeSessionId === s.id) await cancelBooking(b);
      } else if (s.metadata?.kind === "order") {
        const o = await getOrder(id);
        if (o && o.status === "pending" && o.stripeSessionId === s.id) {
          o.status = "cancelled";
          await saveOrder(o);
        }
      }
      break;
    }
  }
  return new Response("ok");
}
