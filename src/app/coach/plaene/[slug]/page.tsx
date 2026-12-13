import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, ChevronLeft } from "lucide-react";
import { BuyButton } from "@/components/BuyButton";
import { Notice } from "@/components/Notice";
import { WeekSplit } from "@/components/WeekSplit";
import { getCurrentUser } from "@/lib/auth";
import { productFile } from "@/lib/files";
import { hasPaid } from "@/lib/records";
import { chf, getSettings, PRODUCT_SLUGS, productInfo, type ProductSlug } from "@/lib/settings";
import { stripeConfigured } from "@/lib/stripe";
import { href } from "@/lib/site-server";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/coach/plaene/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  if (!PRODUCT_SLUGS.includes(slug as ProductSlug)) return {};
  const s = await getSettings();
  const p = s.products[slug as ProductSlug];
  return { title: p.name, description: p.tagline };
}

export default async function ProductPage(props: PageProps<"/coach/plaene/[slug]">) {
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
  const online = stripeConfigured();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <nav aria-label="Pfad">
        <Link href={await href("coach", "/")} className="btn btn-ghost btn-sm">
          <ChevronLeft size={16} /> Coach
        </Link>
      </nav>
      <div className="mt-8 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div>
          <span className="sticker">{slug === "trainingsplan" ? "Montag bis Freitag" : "Ernährung"}</span>
          <h1 className="heading mt-6 text-[clamp(2.5rem,6vw,4.4rem)]">{product.name}</h1>
          <p className="lead mt-5 max-w-xl">{product.tagline}</p>

          <h2 className="heading mt-12 text-3xl">Das bekommst du</h2>
          <ul className="mt-4 space-y-3">
            {info.includes.map((i) => (
              <li key={i} className="flex items-start gap-3 font-medium">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded bg-navy text-white">
                  <Check size={13} strokeWidth={3} />
                </span>
                {i}
              </li>
            ))}
          </ul>
          <h2 className="heading mt-10 text-3xl">Lieferung</h2>
          <p className="mt-3 max-w-xl text-fg-muted">{info.delivery}</p>

          {slug === "trainingsplan" ? (
            <div className="mt-12 max-w-xl">
              <WeekSplit title="So ist die Woche aufgebaut" />
              <p className="mt-3 text-sm text-fg-dim">Alle Übungen mit Reihenfolge siehst du nach dem Kauf.</p>
            </div>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6 shadow-lift sm:p-8">
            {search.abgebrochen ? (
              <div className="mb-6">
                <Notice tone="warn">Zahlung abgebrochen, es wurde nichts belastet.</Notice>
              </div>
            ) : null}
            <span className="chip bg-navy text-white">Einmalig</span>
            <p className="heading mt-4 text-5xl">{available ? chf(product.price) : "Bald"}</p>
            <p className="mt-2 text-sm text-fg-dim">Dauerhafter Zugriff im Kundenbereich</p>
            <div className="mt-7">
              {owned ? (
                <Link href={slug === "trainingsplan" ? "/konto/trainingsplan" : "/konto"} className="btn btn-primary w-full">
                  Schon gekauft: öffnen
                </Link>
              ) : available ? (
                <BuyButton slug={slug} label={online ? "Jetzt kaufen" : "Jetzt bestellen"} />
              ) : (
                <p className="text-fg-muted">
                  Dieser Plan ist bald verfügbar. Bis dahin:{" "}
                  <Link href={await href("coach", "/buchen")} className="link">
                    Live-Coaching buchen
                  </Link>
                  .
                </p>
              )}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-fg-dim">
              {online
                ? "Bezahlung mit TWINT oder Karte über Stripe. Für den Kauf brauchst du ein kostenloses Kundenkonto."
                : <>Für die Bestellung brauchst du ein kostenloses Kundenkonto. Die Zahlungsangaben bekommst du per <span className="whitespace-nowrap">E-Mail</span>.</>}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
