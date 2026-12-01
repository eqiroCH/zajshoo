# Zajshoo – Websites

Eine App für alle Zajshoo-Seiten: Dachseite (`zajshoo.ch`), Coaching (`coach.zajshoo.ch`) mit
Trainingsplan-/Ernährungsplan-Shop, Live-Coaching-Buchung (30/60 Min.), Kundenbereich und privatem
Admin-Kalender. Sportliches Design (Rot, Volt, Stahlgrau, Grossbuchstaben-Headlines), mobil optimiert, Preise in CHF.

## Aufbau (Bereiche & Domains)

| Bereich | Route im Code | Mit eigener Domain | Ohne Domain (netlify.app / lokal) |
| --- | --- | --- | --- |
| Dachseite | `src/app/(hub)` | `zajshoo.ch` | `/` |
| Coach | `src/app/coach` | `coach.zajshoo.ch` | `/coach` |
| Geteilt: Konto, Checkout, Rechtliches | `src/app/(shared)` | auf jeder Domain | `/konto`, `/impressum` … |
| Admin | `src/app/admin` | auf jeder Domain unter `/admin` | `/admin` |
| Später: Shop | `src/app/shop` (anlegen) | `shop.zajshoo.ch` | `/shop` |

Das Routing nach Subdomain macht `src/proxy.ts`, aktiv sobald `NEXT_PUBLIC_ROOT_DOMAIN` gesetzt ist.
Links zwischen den Bereichen immer über `href("coach", "/pfad")` (Server) bzw. `useSiteHref()` (Client)
bauen – dann stimmen sie mit und ohne Domain. Das Login-Cookie gilt auf der eigenen Domain für alle
Subdomains (ein Konto für Coach und späteren Shop).

**Neuen Bereich (z. B. Shop) hinzufügen:** `src/app/shop/…` anlegen, in `src/lib/sites.ts` `shop`
ergänzen, in `src/proxy.ts` den Host `shop.<domain>` analog zu `coach` umschreiben, Domain-Alias in
Netlify hinzufügen.

### Eigene Domain einrichten

1. Domain kaufen (z. B. `zajshoo.ch`).
2. Netlify → Projekt `coach-zajshoo` → *Domain management*: `zajshoo.ch` als Primary Domain, dazu
   `www.zajshoo.ch` und `coach.zajshoo.ch` als Domain-Aliase (später `shop.zajshoo.ch`).
3. DNS beim Registrar auf Netlify zeigen lassen (am einfachsten Netlify DNS / Nameserver übernehmen).
4. Umgebungsvariablen: `NEXT_PUBLIC_ROOT_DOMAIN=zajshoo.ch`, `SITE_URL=https://zajshoo.ch` → neu deployen.
5. Falls Stripe aktiv: Webhook-URL auf `https://zajshoo.ch/api/stripe/webhook` ändern.

**Stack:** Next.js 16 (App Router) · Tailwind 4 · Netlify (Hosting + Netlify Blobs als Datenspeicher) ·
Stripe Checkout (Karte & TWINT) · Resend (E-Mails). Umsetzung: [Eqiro](https://eqiro.ch).

## Funktionen

| Bereich | Was es kann |
| --- | --- |
| Dachseite `/` | Überblick Zajshoo, Kacheln zu Coach und (bald) Shop |
| Coach `/coach` | Hero mit Wochenplan, Vorschau Montag, Angebote, Ablauf Coaching, FAQ |
| Pläne `/coach/plaene/trainingsplan`, `/coach/plaene/ernaehrungsplan` | Kauf mit Kundenkonto, danach sofort freigeschaltet |
| Buchen `/coach/buchen` | Kalender: freien Tag antippen → Popup mit Dauer (30/60), Uhrzeit, ggf. Login/Konto und Buchen. Freie Zeiten live aus dem Kalender |
| Kundenbereich `/konto` | Login/Registrierung, gekaufte Pläne, PDF-Download, Termine inkl. Video-Call-Link |
| Trainingsplan `/konto/trainingsplan` | Interaktiver Plan zum Abhaken (Fortschritt lokal gespeichert), «Als PDF speichern» |
| Admin `/admin` | Kalender (Tage/Zeiten sperren), Buchungen (bestätigen, bezahlt, Link senden, stornieren), Bestellungen, Preise/Produkte/PDF-Upload, Öffnungszeiten |

Standardmässig ist **jeder Tag 08:00–21:00 buchbar**, bis im Admin etwas gesperrt wird (Vorlaufzeit 12 h,
Buchungsfenster 60 Tage – alles im Admin unter «Einstellungen» änderbar).

## Zahlungsmodi

- **Ohne Stripe-Schlüssel (Start):** Bestellungen/Termine werden als «Zahlung offen» bzw. «Angefragt»
  gespeichert. Der Kunde bekommt den Zahlungshinweis (TWINT/Überweisung, Text im Admin anpassbar).
  Zajshoo markiert im Admin «Als bezahlt» → Plan wird freigeschaltet bzw. Termin bestätigt.
- **Mit Stripe:** Checkout mit Karte und TWINT. Termin wird 31 Min. reserviert, nach Zahlung automatisch
  bestätigt. Bricht der Kunde ab, wird der Slot sofort freigegeben.

## Umgebungsvariablen (Netlify → Project configuration → Environment variables)

| Variable | Pflicht | Zweck |
| --- | --- | --- |
| `SESSION_SECRET` | ja | Zufallswert (≥ 32 Zeichen) zum Signieren der Login-Cookies |
| `ADMIN_PASSWORD` | ja | Passwort für `/admin` |
| `SITE_URL` | ja | z. B. `https://zajshoo.ch` (ohne Domain: `https://coach-zajshoo.netlify.app`) – für Links in Mails |
| `NEXT_PUBLIC_ROOT_DOMAIN` | mit Domain | z. B. `zajshoo.ch` – schaltet das Subdomain-Routing ein |
| `STRIPE_SECRET_KEY` | optional | Stripe aktivieren (Karte + TWINT) |
| `STRIPE_WEBHOOK_SECRET` | empfohlen mit Stripe | Signatur des Webhooks |
| `RESEND_API_KEY`, `EMAIL_FROM` | optional | Bestätigungs-Mails, «Passwort vergessen» |
| `ADMIN_EMAIL` | optional | Benachrichtigung an Zajshoo bei neuen Buchungen/Käufen |

Nach jeder Änderung **neu deployen** (Variablen werden beim Build gesetzt).

### Stripe einrichten

1. Stripe-Konto für Zajshoo (Land Schweiz, Währung CHF). Unter *Settings → Payment methods* **TWINT** aktivieren.
2. *Developers → API keys* → Secret Key als `STRIPE_SECRET_KEY` setzen.
3. *Developers → Webhooks* → Endpoint `https://<domain>/api/stripe/webhook` mit den Events
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, `checkout.session.expired`. Signing Secret als `STRIPE_WEBHOOK_SECRET` setzen.
4. Neu deployen. Im Admin unter «Einstellungen → Verbindungen» erscheint Stripe dann grün.

### E-Mails (Resend)

1. Konto auf resend.com, eigene Domain verifizieren (DNS-Einträge).
2. `RESEND_API_KEY`, `EMAIL_FROM="Coach Zajshoo <hallo@domain.ch>"`, `ADMIN_EMAIL` setzen, neu deployen.

Ohne Resend funktioniert alles, es werden nur keine Mails verschickt (dann im Admin die Kunden manuell anschreiben).

## Vor dem Livegang ausfüllen

- `src/lib/site.ts`: Name, Adresse, Kontakt-E-Mail (Impressum/Datenschutz), TikTok-/Instagram-Links, Markenname.
- Preise im Admin prüfen (Startwerte: Trainingsplan CHF 29, Ernährungsplan CHF 29, Coaching 30 Min. CHF 40 / 60 Min. CHF 70).
- Ernährungsplan: PDF im Admin hochladen und Produkt aktiv schalten.
- AGB (`src/app/(site)/agb/page.tsx`): Absage-/Verschiebungsregel (Vorschlag: 24 h) bestätigen.

## Entwicklung

```bash
npm install
cp .env.example .env.local   # SESSION_SECRET + ADMIN_PASSWORD setzen
npm run dev                  # http://localhost:3000
npm run lint && npm run build
```

Lokal werden Daten in `./.data` gespeichert (statt Netlify Blobs). Auf Netlify liegen Konten, Bestellungen,
Buchungen, Kalender-Sperren und PDFs im Blobs-Store `zajshoo` (*Netlify → Data & Storage → Blobs*).

### Wo was liegt

| Was | Datei |
| --- | --- |
| Trainingsplan-Inhalt (Übungen) | `src/lib/plan.ts` |
| Standardpreise, Produkttexte, Öffnungszeiten | `src/lib/settings.ts` (laufend im Admin änderbar) |
| Kontakt/Impressum-Daten, Markenname | `src/lib/site.ts` |
| Bereiche/Subdomains | `src/lib/sites.ts`, `src/proxy.ts` |
| Farben, Schrift, Buttons | `src/app/globals.css` (`@theme`) |
| Slot-Logik (Verfügbarkeit, Reservierung) | `src/lib/availability.ts` |
| Zahlung/Bestätigung | `src/lib/fulfil.ts`, `src/app/api/checkout/*`, `src/app/api/stripe/webhook` |
