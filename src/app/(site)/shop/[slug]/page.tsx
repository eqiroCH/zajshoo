import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { BuyButton } from "@/components/BuyButton";
import { Notice } from "@/components/Notice";
import { WeekSplit } from "@/components/WeekSplit";
import { getCurrentUser } from "@/lib/auth";
import { productFile } from "@/lib/files";
import { hasPaid } from "@/lib/records";
import { chf, getSettings, PRODUCT_SLUGS, productInfo, type ProductSlug } from "@/lib/settings";
import { stripeConfigured } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  if (!PRODUCT_SLUGS.includes(slug as ProductSlug)) return {};
  const s = await getSettings();
  const p = s.products[slug as ProductSlug];
  return { title: p.name, description: p.tagline };
}

export default async function ProductPage(props: PageProps<"/shop/[slug]">) {
  const { slug: raw } = await props.params;
  const search = await props.searchParams;
  if (!PRODUCT_SLUGS.includes(raw as ProductSlug)) notFound();
  const slug = raw as ProductSlug;

  const [settings, file, user] = await Promise.all([getSettings(), productFile(slug), getCurrentUser()]);
  const product = settings.products[slug];
  const info = productInfo[slug];
  const owned = user ? await hasPaid(user.email, slug) : false;
  const needsFile = slug === "ernaehrungsplan";
  const available = product.active && (!needsFile || !!file);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
      <nav aria-label="Pfad" className="text-sm text-ash">
        <Link href="/" className="hover:text-chalk">Start</Link> <span className="mx-1">/</span> Shop
      </nav>
      <div className="mt-6 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow">{slug === "trainingsplan" ? "Trainingsplan" : "Ernährung"}</p>
          <h1 className="display mt-3 text-[clamp(3.2rem,9vw,7rem)]">{product.name}</h1>
          <p className="mt-5 max-w-xl text-lg text-smoke">{product.tagline}</p>

          <h2 className="mt-12 text-sm font-bold tracking-widest text-ash uppercase">Das bekommst du</h2>
          <ul className="mt-4 space-y-3">
            {info.includes.map((i) => (
              <li key={i} className="flex gap-3">
                <Check size={20} className="mt-0.5 shrink-0 text-flare" /> {i}
              </li>
            ))}
          </ul>
          <h2 className="mt-10 text-sm font-bold tracking-widest text-ash uppercase">Lieferung</h2>
          <p className="mt-3 max-w-xl text-smoke">{info.delivery}</p>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6 sm:p-8">
            {search.abgebrochen ? (
              <div className="mb-6">
                <Notice tone="warn">Zahlung abgebrochen, es wurde nichts belastet.</Notice>
              </div>
            ) : null}
            <p className="text-sm font-semibold text-smoke">Preis</p>
            <p className="display mt-1 text-6xl">{available ? chf(product.price) : "Bald"}</p>
            <p className="mt-2 text-xs text-ash">Einmalig, inkl. aller Kosten. Zugriff dauerhaft im Kundenbereich.</p>
            <div className="mt-7">
              {owned ? (
                <Link href={slug === "trainingsplan" ? "/konto/plan" : "/konto"} className="btn btn-primary w-full">
                  Schon gekauft: Öffnen
                </Link>
              ) : available ? (
                <BuyButton slug={slug} label={stripeConfigured() ? "Jetzt kaufen" : "Jetzt bestellen"} />
              ) : (
                <p className="text-smoke">
                  Dieser Plan ist bald verfügbar. Bis dahin:{" "}
                  <Link href="/coaching" className="text-chalk underline">Live-Coaching buchen</Link>.
                </p>
              )}
            </div>
            <p className="mt-5 text-xs leading-relaxed text-ash">
              {stripeConfigured()
                ? "Bezahlung mit TWINT oder Karte über Stripe. Für den Kauf brauchst du ein kostenloses Kundenkonto."
                : "Für die Bestellung brauchst du ein kostenloses Kundenkonto. Die Zahlungsangaben bekommst du per E-Mail."}
            </p>
          </div>
        </aside>
      </div>

      {slug === "trainingsplan" ? (
        <section className="mt-20">
          <h2 className="display text-5xl">Deine Woche</h2>
          <p className="mt-3 text-smoke">So ist der Split aufgebaut. Alle Übungen siehst du nach dem Kauf.</p>
          <div className="mt-8">
            <WeekSplit />
          </div>
        </section>
      ) : null}
    </div>
  );
}
