import { getCurrentUser } from "@/lib/auth";
import { acquireSlots, availableSlots, releaseSlots } from "@/lib/availability";
import { layout, notifyAdmin, sendEmail } from "@/lib/email";
import { fail, json, readJson, str } from "@/lib/http";
import { newId } from "@/lib/ids";
import { bookingsOf, saveBooking, type Booking } from "@/lib/records";
import { chf, coachingPrice, getSettings } from "@/lib/settings";
import { site } from "@/lib/site";
import { getStripe } from "@/lib/stripe";
import { requestOrigin } from "@/lib/site-server";
import { formatDateLong, isDate, isTime, zurichToDate } from "@/lib/time";
import { isTopic, topicLabel } from "@/lib/topics";

// Stripe verlangt mind. 30 Min. bis zum Ablauf der Checkout-Session → etwas Puffer
const HOLD_MINUTES = 31;
const MAX_OPEN_REQUESTS = 2;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Bitte melde dich zuerst an.", 401);
  const body = await readJson(req);
  const duration = Number(body.duration);
  const { date, time } = body;
  if ((duration !== 30 && duration !== 60) || !isDate(date) || !isTime(time)) return fail("Ungültige Auswahl.");
  const note = str(body.note, 1000);
  const topic = isTopic(body.topic) ? body.topic : "training";

  const settings = await getSettings();
  if (!settings.coaching.active) return fail("Coaching ist gerade nicht buchbar.");
  const open = (await bookingsOf(user.email)).filter((b) => b.status === "pending");
  if (open.length >= MAX_OPEN_REQUESTS) {
    return fail("Du hast schon offene Terminanfragen. Sobald diese bestätigt sind, kannst du weitere buchen.", 429);
  }
  const free = await availableSlots(date, duration, settings);
  if (!free.includes(time)) return fail("Dieser Termin ist leider nicht mehr frei. Bitte wähl eine andere Zeit.", 409);

  const stripe = getStripe();
  const now = Date.now();
  const booking: Booking = {
    id: newId(),
    email: user.email,
    name: user.name,
    duration,
    topic,
    date,
    time,
    start: zurichToDate(date, time).toISOString(),
    price: coachingPrice(settings, duration),
    status: "pending",
    paid: false,
    method: stripe ? "stripe" : "manual",
    note: note || undefined,
    createdAt: new Date(now).toISOString(),
  };
  if (stripe) booking.holdUntil = new Date(now + (HOLD_MINUTES + 5) * 60_000).toISOString();

  const locked = await acquireSlots(date, time, duration, {
    bookingId: booking.id,
    status: stripe ? "hold" : "booked",
    expiresAt: booking.holdUntil,
  });
  if (!locked) return fail("Dieser Termin wurde gerade vergeben. Bitte wähl eine andere Zeit.", 409);

  const label = `${duration} Min. ${topicLabel(topic)} per Video – ${formatDateLong(date)}, ${time} Uhr`;

  if (stripe) {
    try {
      const base = requestOrigin(req);
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        locale: "de",
        customer_email: user.email,
        expires_at: Math.floor(now / 1000) + HOLD_MINUTES * 60,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "chf",
              unit_amount: Math.round(booking.price * 100),
              product_data: { name: label },
            },
          },
        ],
        metadata: { kind: "booking", id: booking.id },
        success_url: `${base}/checkout/erfolg?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${base}/api/checkout/cancel?booking=${booking.id}`,
      });
      booking.stripeSessionId = session.id;
      await saveBooking(booking, true);
      return json({ url: session.url });
    } catch (err) {
      console.error("[checkout/booking]", err);
      await releaseSlots(date, time, duration, booking.id);
      return fail("Die Zahlung konnte nicht gestartet werden. Bitte versuch es nochmals.", 502);
    }
  }

  await saveBooking(booking, true);
  await sendEmail(
    user.email,
    `Terminanfrage erhalten: ${formatDateLong(date)}, ${time} Uhr`,
    layout("Deine Anfrage ist da", [
      `Hey ${user.name}, dein Wunschtermin ist reserviert: ${label} (${chf(booking.price)}).`,
      settings.manualPaymentNote,
      "Sobald der Termin bestätigt ist, siehst du ihn in deinem Kundenbereich.",
    ], { label: "Zum Kundenbereich", href: `${site.url}/konto` }),
  );
  await notifyAdmin(`Neue Terminanfrage: ${formatDateLong(date)}, ${time}`, [
    `${user.name} (${user.email}) – ${topicLabel(topic)}, ${duration} Minuten, ${chf(booking.price)}.`,
    note ? `Notiz: ${note}` : "",
    "Im Admin unter «Buchungen» bestätigen und bei Zahlungseingang als bezahlt markieren.",
  ].filter(Boolean));
  return json({ redirect: `/konto?gebucht=${booking.id}` });
}
