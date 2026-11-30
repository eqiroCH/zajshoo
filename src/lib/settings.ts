import "server-only";
import { kv } from "./store";

export type ProductSlug = "trainingsplan" | "ernaehrungsplan";
export const PRODUCT_SLUGS: ProductSlug[] = ["trainingsplan", "ernaehrungsplan"];

export type ProductSettings = {
  name: string;
  tagline: string;
  price: number; // CHF, ganze Franken
  active: boolean;
};

export type DayHours = { open: boolean; from: string; to: string };

export type Settings = {
  products: Record<ProductSlug, ProductSettings>;
  coaching: { active: boolean; price30: number; price60: number };
  /** Index 0 = Sonntag … 6 = Samstag */
  hours: DayHours[];
  leadHours: number;
  horizonDays: number;
  manualPaymentNote: string;
};

export const DEFAULT_SETTINGS: Settings = {
  products: {
    trainingsplan: {
      name: "Trainingsplan",
      tagline: "Der 5-Tage-Split: Montag bis Freitag, jede Übung in der richtigen Reihenfolge.",
      price: 29,
      active: true,
    },
    ernaehrungsplan: {
      name: "Ernährungsplan",
      tagline: "Was du isst, damit das Training auch ankommt.",
      price: 29,
      active: false, // aktiv schalten, sobald das PDF im Admin hochgeladen ist
    },
  },
  coaching: { active: true, price30: 40, price60: 70 },
  // Standard: jeden Tag buchbar, bis im Admin etwas gesperrt wird
  hours: Array.from({ length: 7 }, () => ({ open: true, from: "08:00", to: "21:00" })),
  leadHours: 12,
  horizonDays: 60,
  manualPaymentNote:
    "Du erhältst die Zahlungsangaben (TWINT oder Banküberweisung) per E-Mail. Sobald die Zahlung eingegangen ist, wird deine Bestellung freigeschaltet.",
};

const KEY = "settings";

export async function getSettings(): Promise<Settings> {
  const saved = await kv().getJSON<Partial<Settings>>(KEY);
  if (!saved) return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    products: {
      trainingsplan: { ...DEFAULT_SETTINGS.products.trainingsplan, ...saved.products?.trainingsplan },
      ernaehrungsplan: { ...DEFAULT_SETTINGS.products.ernaehrungsplan, ...saved.products?.ernaehrungsplan },
    },
    coaching: { ...DEFAULT_SETTINGS.coaching, ...saved.coaching },
    hours: saved.hours?.length === 7 ? saved.hours : DEFAULT_SETTINGS.hours,
  };
}

export async function saveSettings(s: Settings) {
  await kv().setJSON(KEY, s);
}

export function coachingPrice(s: Settings, duration: 30 | 60) {
  return duration === 30 ? s.coaching.price30 : s.coaching.price60;
}

export function chf(amount: number) {
  return `CHF ${Number.isInteger(amount) ? `${amount}.–` : amount.toFixed(2)}`;
}

/** Statische Produktinfos (Inhalt, Lieferung) – Preise/Namen kommen aus den Settings. */
export const productInfo: Record<ProductSlug, { delivery: string; includes: string[] }> = {
  trainingsplan: {
    delivery: "Sofort nach der Zahlung in deinem Kundenbereich – als interaktiver Plan zum Abhaken und als PDF.",
    includes: [
      "5 Trainingstage, 2 Ruhetage",
      "Alle Übungen nach Muskelgruppen sortiert",
      "Deutsche und englische Übungsnamen",
      "Optionale 30-Minuten-Cardio-Einheit pro Tag",
      "Abhaken direkt auf dem Handy",
    ],
  },
  ernaehrungsplan: {
    delivery: "Als PDF zum Download in deinem Kundenbereich, sofort nach der Zahlung.",
    includes: ["Als PDF fürs Handy und zum Ausdrucken", "Einmal kaufen, dauerhaft Zugriff im Kundenbereich"],
  },
};
