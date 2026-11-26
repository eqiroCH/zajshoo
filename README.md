# Coach Zajshoo – Website

Website für Coach Zajshoo: Trainingsplan- und Ernährungsplan-Shop, Live-Coaching-Buchung (30/60 Min.),
Kundenbereich und privater Admin-Kalender. Schwarz/Rot, mobil optimiert, Preise in CHF.

**Stack:** Next.js 16 (App Router) · Tailwind 4 · Netlify (Hosting + Netlify Blobs als Datenspeicher) ·
Stripe Checkout (Karte & TWINT) · Resend (E-Mails). Umsetzung: [Eqiro](https://eqiro.ch).

## Funktionen

| Bereich | Was es kann |
| --- | --- |
| Startseite `/` | Hero, Wochen-Split, Vorschau Montag, Angebote, Ablauf Coaching, FAQ |
| Shop `/shop/trainingsplan`, `/shop/ernaehrungsplan` | Kauf mit Kundenkonto, danach sofort freigeschaltet |
| Coaching `/coaching` | Dauer → Tag → Uhrzeit → Konto → Zahlung. Freie Zeiten live aus dem Kalender |
| Kundenbereich `/konto` | Login/Registrierung, gekaufte Pläne, PDF-Download, Termine inkl. Video-Call-Link |
| Trainingsplan `/konto/plan` | Interaktiver Plan zum Abhaken (Fortschritt lokal gespeichert), «Als PDF speichern» |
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
| `SITE_URL` | ja | z. B. `https://coach-zajshoo.netlify.app` – für Links in Mails und Stripe |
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

- `src/lib/site.ts`: Name, Adresse, Kontakt-E-Mail (Impressum/Datenschutz), TikTok-/Instagram-Links.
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
| Kontakt/Impressum-Daten | `src/lib/site.ts` |
| Slot-Logik (Verfügbarkeit, Reservierung) | `src/lib/availability.ts` |
| Zahlung/Bestätigung | `src/lib/fulfil.ts`, `src/app/api/checkout/*`, `src/app/api/stripe/webhook` |
