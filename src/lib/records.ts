import "server-only";
import { kv } from "./store";
import { normalizeEmail } from "./auth";
import type { ProductSlug } from "./settings";
import { releaseSlots } from "./availability";
import type { TopicId } from "./topics";

export type PaymentMethod = "stripe" | "manual";

export type Order = {
  id: string;
  email: string;
  name: string;
  slug: ProductSlug;
  productName: string;
  price: number;
  status: "pending" | "paid" | "cancelled";
  method: PaymentMethod;
  stripeSessionId?: string;
  createdAt: string;
  paidAt?: string;
};

export type Booking = {
  id: string;
  email: string;
  name: string;
  duration: 30 | 60;
  /** Thema (Training, Trainingsplan, Lifecoaching …); fehlt bei alten Buchungen */
  topic?: TopicId;
  date: string;
  time: string;
  start: string; // ISO (UTC)
  price: number;
  /** pending = wartet auf Zahlung (Stripe) bzw. Anfrage (manuell) */
  status: "pending" | "confirmed" | "cancelled";
  paid: boolean;
  method: PaymentMethod;
  stripeSessionId?: string;
  holdUntil?: string;
  meetingLink?: string;
  note?: string;
  createdAt: string;
  cancelledAt?: string;
};

// ---------- Bestellungen ----------
const orderKey = (id: string) => `orders/${id}`;
const userOrderKey = (email: string, id: string) => `user-orders/${normalizeEmail(email)}/${id}`;

export async function saveOrder(order: Order, isNew = false) {
  await kv().setJSON(orderKey(order.id), order);
  if (isNew) await kv().setJSON(userOrderKey(order.email, order.id), {});
}

export const getOrder = (id: string) => kv().getJSON<Order>(orderKey(id));

export async function listOrders() {
  const keys = await kv().list("orders/");
  const orders = await Promise.all(keys.map((k) => kv().getJSON<Order>(k)));
  return orders.filter((o): o is Order => !!o).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function ordersOf(email: string) {
  const prefix = `user-orders/${normalizeEmail(email)}/`;
  const keys = await kv().list(prefix);
  const orders = await Promise.all(keys.map((k) => getOrder(k.slice(prefix.length))));
  return orders.filter((o): o is Order => !!o).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function hasPaid(email: string, slug: ProductSlug) {
  return (await ordersOf(email)).some((o) => o.slug === slug && o.status === "paid");
}

// ---------- Buchungen ----------
const bookingKey = (id: string) => `bookings/${id}`;
const userBookingKey = (email: string, id: string) => `user-bookings/${normalizeEmail(email)}/${id}`;

export async function saveBooking(b: Booking, isNew = false) {
  await kv().setJSON(bookingKey(b.id), b);
  if (isNew) await kv().setJSON(userBookingKey(b.email, b.id), {});
}

export const getBooking = (id: string) => kv().getJSON<Booking>(bookingKey(id));

/** Abgelaufene Stripe-Reservierungen automatisch stornieren. */
async function expireIfStale(b: Booking) {
  if (b.status === "pending" && b.method === "stripe" && b.holdUntil && new Date(b.holdUntil).getTime() < Date.now()) {
    b.status = "cancelled";
    b.cancelledAt = new Date().toISOString();
    await saveBooking(b);
    await releaseSlots(b.date, b.time, b.duration, b.id);
  }
  return b;
}

export async function listBookings() {
  const keys = await kv().list("bookings/");
  const all = await Promise.all(keys.map((k) => kv().getJSON<Booking>(k)));
  const live = await Promise.all(all.filter((b): b is Booking => !!b).map(expireIfStale));
  return live.sort((a, b) => a.start.localeCompare(b.start));
}

export async function bookingsOf(email: string) {
  const prefix = `user-bookings/${normalizeEmail(email)}/`;
  const keys = await kv().list(prefix);
  const all = await Promise.all(keys.map((k) => getBooking(k.slice(prefix.length))));
  const live = await Promise.all(all.filter((b): b is Booking => !!b).map(expireIfStale));
  return live.sort((a, b) => a.start.localeCompare(b.start));
}

/** Teilt Buchungen in anstehend/vergangen (stornierte fallen weg). */
export function splitByTime(bookings: Booking[], now = Date.now()) {
  const live = bookings.filter((b) => b.status !== "cancelled");
  const end = (b: Booking) => new Date(b.start).getTime() + b.duration * 60_000;
  return { upcoming: live.filter((b) => end(b) > now), past: live.filter((b) => end(b) <= now) };
}

export async function cancelBooking(b: Booking) {
  b.status = "cancelled";
  b.cancelledAt = new Date().toISOString();
  await saveBooking(b);
  await releaseSlots(b.date, b.time, b.duration, b.id);
  return b;
}

export function bookingLabel(b: Booking) {
  if (b.status === "cancelled") return "Storniert";
  if (b.status === "confirmed") return b.paid ? "Bestätigt" : "Bestätigt · Zahlung offen";
  return b.method === "stripe" ? "Zahlung ausstehend" : "Angefragt";
}

/** Einmal-Marker, z. B. damit Bestätigungsmails nicht doppelt rausgehen. */
export async function once(key: string) {
  return kv().setJSON(`once/${key}`, { at: new Date().toISOString() }, { onlyIfNew: true });
}
