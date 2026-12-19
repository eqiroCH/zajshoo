export type DayHours = { open: boolean; from: string; to: string };
export type DayBlock = { full: boolean; times: string[] };
export type ProductSettings = { name: string; tagline: string; price: number; active: boolean };
export type Settings = {
  products: Record<"trainingsplan" | "ernaehrungsplan", ProductSettings>;
  coaching: { active: boolean; price30: number; price60: number };
  hours: DayHours[];
  leadHours: number;
  horizonDays: number;
  manualPaymentNote: string;
};
export type FileInfo = { filename: string; size: number; uploadedAt: string } | null;
export type Booking = {
  id: string;
  email: string;
  name: string;
  duration: 30 | 60;
  topic?: string;
  date: string;
  time: string;
  start: string;
  price: number;
  status: "pending" | "confirmed" | "cancelled";
  paid: boolean;
  method: "stripe" | "manual";
  meetingLink?: string;
  note?: string;
  createdAt: string;
};
export type Order = {
  id: string;
  email: string;
  name: string;
  slug: string;
  productName: string;
  price: number;
  status: "pending" | "paid" | "cancelled";
  method: "stripe" | "manual";
  createdAt: string;
  paidAt?: string;
};

export function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
export function fromMin(n: number) {
  return `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
}
export function slotList(h: DayHours) {
  if (!h.open) return [];
  const out: string[] = [];
  for (let t = toMin(h.from); t + 30 <= toMin(h.to); t += 30) out.push(fromMin(t));
  return out;
}
export function weekday(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
export function niceDate(date: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("de-CH", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}
export function todayZurich() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich" }).format(new Date());
}
export const chf = (n: number) => `CHF ${Number.isInteger(n) ? `${n}.–` : n.toFixed(2)}`;
export function bookingLabel(b: Booking) {
  if (b.status === "cancelled") return "Storniert";
  if (b.status === "confirmed") return b.paid ? "Bestätigt" : "Bestätigt · Zahlung offen";
  return b.method === "stripe" ? "Zahlung ausstehend" : "Angefragt";
}
