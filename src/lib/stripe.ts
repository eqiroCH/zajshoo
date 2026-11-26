import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function stripeConfigured() {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

/** Basis-URL für Redirects: SITE_URL, sonst die Herkunft der Anfrage. */
export function baseUrl(req: Request) {
  const fromEnv = process.env.SITE_URL;
  if (fromEnv && process.env.NODE_ENV === "production") return fromEnv.replace(/\/$/, "");
  return new URL(req.url).origin;
}
