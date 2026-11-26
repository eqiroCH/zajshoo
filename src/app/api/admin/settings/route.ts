import { guard } from "@/lib/admin-guard";
import { emailConfigured } from "@/lib/email";
import { productFile } from "@/lib/files";
import { fail, json, readJson, str } from "@/lib/http";
import { getSettings, PRODUCT_SLUGS, saveSettings, type Settings } from "@/lib/settings";
import { stripeConfigured } from "@/lib/stripe";
import { toMinutes } from "@/lib/time";

export const dynamic = "force-dynamic";

async function payload() {
  const settings = await getSettings();
  const files = Object.fromEntries(
    await Promise.all(PRODUCT_SLUGS.map(async (s) => [s, await productFile(s)] as const)),
  );
  return {
    settings,
    files,
    status: {
      stripe: stripeConfigured(),
      stripeWebhook: !!process.env.STRIPE_WEBHOOK_SECRET,
      email: emailConfigured(),
      adminEmail: !!process.env.ADMIN_EMAIL,
    },
  };
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return json(await payload());
}

const price = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 1 && n <= 10000 ? Math.round(n * 100) / 100 : null;
};
const hhmm = (v: unknown) => typeof v === "string" && /^([01]\d|2[0-3]):(00|30)$|^24:00$/.test(v);

export async function PUT(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = (await readJson<Settings>(req)) as Partial<Settings>;
  const current = await getSettings();
  const next: Settings = structuredClone(current);

  if (body.products) {
    for (const slug of PRODUCT_SLUGS) {
      const p = body.products[slug];
      if (!p) continue;
      const pr = price(p.price);
      if (pr === null) return fail("Preise müssen zwischen 1 und 10'000 CHF liegen.");
      const name = str(p.name, 120);
      if (!name) return fail("Produktname darf nicht leer sein.");
      next.products[slug] = { name, tagline: str(p.tagline, 200), price: pr, active: !!p.active };
    }
  }
  if (body.coaching) {
    const p30 = price(body.coaching.price30);
    const p60 = price(body.coaching.price60);
    if (p30 === null || p60 === null) return fail("Preise müssen zwischen 1 und 10'000 CHF liegen.");
    next.coaching = { active: !!body.coaching.active, price30: p30, price60: p60 };
  }
  if (body.hours) {
    if (!Array.isArray(body.hours) || body.hours.length !== 7) return fail("Ungültige Öffnungszeiten");
    for (const h of body.hours) {
      if (!hhmm(h?.from) || !hhmm(h?.to)) return fail("Zeiten im Format HH:00 oder HH:30 angeben.");
      if (h.open && toMinutes(h.to) - toMinutes(h.from) < 30) return fail("«Bis» muss mindestens 30 Minuten nach «Von» liegen.");
    }
    next.hours = body.hours.map((h) => ({ open: !!h.open, from: h.from, to: h.to }));
  }
  if (body.leadHours !== undefined) {
    const n = Number(body.leadHours);
    if (!Number.isInteger(n) || n < 0 || n > 24 * 14) return fail("Vorlaufzeit: 0 bis 336 Stunden.");
    next.leadHours = n;
  }
  if (body.horizonDays !== undefined) {
    const n = Number(body.horizonDays);
    if (!Number.isInteger(n) || n < 1 || n > 365) return fail("Buchungsfenster: 1 bis 365 Tage.");
    next.horizonDays = n;
  }
  if (body.manualPaymentNote !== undefined) next.manualPaymentNote = str(body.manualPaymentNote, 600);

  await saveSettings(next);
  return json(await payload());
}
