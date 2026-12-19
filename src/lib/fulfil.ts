import "server-only";
import type Stripe from "stripe";
import { getBooking, getOrder, once, saveBooking, saveOrder, type Booking, type Order } from "./records";
import { updateSlots } from "./availability";
import { layout, notifyAdmin, sendEmail } from "./email";
import { site } from "./site";
import { chf } from "./settings";
import { formatDateLong } from "./time";
import { topicLabel } from "./topics";

export async function markOrderPaid(order: Order) {
  if (order.status !== "paid") {
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    await saveOrder(order);
  }
  if (await once(`order-paid-${order.id}`)) {
    await sendEmail(
      order.email,
      `Dein ${order.productName} ist bereit`,
      layout(
        "Danke für deinen Kauf!",
        [
          `Hey ${order.name}, deine Zahlung über ${chf(order.price)} ist eingegangen.`,
          `${order.productName} ist ab sofort in deinem Kundenbereich freigeschaltet.`,
        ],
        { label: "Zum Kundenbereich", href: `${site.url}/konto` },
      ),
    );
    await notifyAdmin(`Neuer Verkauf: ${order.productName}`, [
      `${order.name} (${order.email}) hat ${order.productName} für ${chf(order.price)} gekauft.`,
    ]);
  }
  return order;
}

export async function confirmBooking(b: Booking, paid: boolean) {
  b.status = "confirmed";
  b.paid = b.paid || paid;
  delete b.holdUntil;
  await saveBooking(b);
  await updateSlots(b.date, b.time, b.duration, { bookingId: b.id, status: "booked" });
  if (await once(`booking-confirmed-${b.id}`)) {
    await sendEmail(
      b.email,
      `Termin bestätigt: ${formatDateLong(b.date)}, ${b.time} Uhr`,
      layout(
        "Dein Coaching ist gebucht",
        [
          `Hey ${b.name}, dein Coaching ist bestätigt: ${topicLabel(b.topic)}, ${b.duration} Minuten per Video.`,
          `Termin: ${formatDateLong(b.date)}, ${b.time} Uhr (Schweizer Zeit).`,
          "Den Link zum Video-Call findest du vor dem Termin in deinem Kundenbereich – du bekommst ihn auch per E-Mail.",
        ],
        { label: "Zum Kundenbereich", href: `${site.url}/konto` },
      ),
    );
    await notifyAdmin(`Neue Buchung: ${formatDateLong(b.date)}, ${b.time}`, [
      `${b.name} (${b.email}) – ${topicLabel(b.topic)}, ${b.duration} Minuten, ${chf(b.price)}, ${b.paid ? "bezahlt" : "Zahlung offen"}.`,
      b.note ? `Notiz: ${b.note}` : "",
    ].filter(Boolean));
  }
  return b;
}

/** Wird vom Webhook und von der Erfolgsseite aufgerufen (idempotent). */
export async function fulfilCheckoutSession(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") return null;
  const kind = session.metadata?.kind;
  const id = session.metadata?.id;
  if (!id) return null;
  if (kind === "order") {
    const order = await getOrder(id);
    if (!order || order.stripeSessionId !== session.id) return null;
    return { kind: "order" as const, order: await markOrderPaid(order) };
  }
  if (kind === "booking") {
    const booking = await getBooking(id);
    if (!booking || booking.stripeSessionId !== session.id) return null;
    if (booking.status === "cancelled") {
      // Zahlung kam nach Ablauf der Reservierung → Admin muss sich melden
      if (!booking.paid) {
        booking.paid = true;
        await saveBooking(booking);
      }
      if (!(await once(`late-payment-${booking.id}`))) return { kind: "booking" as const, booking };
      await notifyAdmin("Zahlung für stornierte Reservierung", [
        `${booking.name} (${booking.email}) hat für ${formatDateLong(booking.date)}, ${booking.time} bezahlt, die Reservierung war aber schon abgelaufen. Bitte manuell klären (Termin bestätigen oder Rückerstattung in Stripe).`,
      ]);
      return { kind: "booking" as const, booking };
    }
    return { kind: "booking" as const, booking: await confirmBooking(booking, true) };
  }
  return null;
}
