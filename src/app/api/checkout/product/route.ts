import { getCurrentUser } from "@/lib/auth";
import { layout, notifyAdmin, sendEmail } from "@/lib/email";
import { fail, json, readJson } from "@/lib/http";
import { newId } from "@/lib/ids";
import { productFile } from "@/lib/files";
import { hasPaid, saveOrder, type Order } from "@/lib/records";
import { chf, getSettings, PRODUCT_SLUGS, type ProductSlug } from "@/lib/settings";
import { site } from "@/lib/site";
import { getStripe } from "@/lib/stripe";
import { absoluteHref, requestOrigin } from "@/lib/site-server";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Bitte melde dich zuerst an.", 401);
  const body = await readJson(req);
  const slug = body.slug as ProductSlug;
  if (!PRODUCT_SLUGS.includes(slug)) return fail("Unbekanntes Produkt", 404);

  const settings = await getSettings();
  const product = settings.products[slug];
  if (!product.active) return fail("Dieses Produkt ist gerade nicht verfügbar.");
  if (slug === "ernaehrungsplan" && !(await productFile(slug))) return fail("Dieses Produkt ist bald verfügbar.");
  if (await hasPaid(user.email, slug)) return json({ redirect: "/konto" });

  const order: Order = {
    id: newId(),
    email: user.email,
    name: user.name,
    slug,
    productName: product.name,
    price: product.price,
    status: "pending",
    method: getStripe() ? "stripe" : "manual",
    createdAt: new Date().toISOString(),
  };

  const stripe = getStripe();
  if (stripe) {
    const base = requestOrigin(req);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "de",
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "chf",
            unit_amount: Math.round(product.price * 100),
            product_data: { name: product.name, description: product.tagline || undefined },
          },
        },
      ],
      metadata: { kind: "order", id: order.id },
      success_url: `${base}/checkout/erfolg?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: absoluteHref(req, "coach", `/plaene/${slug}?abgebrochen=1`),
    });
    order.stripeSessionId = session.id;
    await saveOrder(order, true);
    return json({ url: session.url });
  }

  await saveOrder(order, true);
  await sendEmail(
    user.email,
    `Bestellung erhalten: ${product.name}`,
    layout("Danke für deine Bestellung!", [
      `Hey ${user.name}, wir haben deine Bestellung für ${product.name} (${chf(product.price)}) erhalten.`,
      settings.manualPaymentNote,
    ], { label: "Zum Kundenbereich", href: `${site.url}/konto` }),
  );
  await notifyAdmin(`Neue Bestellung (Zahlung offen): ${product.name}`, [
    `${user.name} (${user.email}) hat ${product.name} für ${chf(product.price)} bestellt.`,
    "Sobald die Zahlung da ist: im Admin unter «Bestellungen» als bezahlt markieren.",
  ]);
  return json({ redirect: `/konto?bestellt=${order.id}` });
}
