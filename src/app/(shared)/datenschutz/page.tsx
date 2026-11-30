import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Datenschutz" };

export default function Datenschutz() {
  const l = site.legal;
  return (
    <LegalPage title="Datenschutz" updated="November 2026">
      <p>
        Diese Erklärung beschreibt, welche Personendaten wir bearbeiten, wenn du diese Website nutzt, ein Kundenkonto erstellst, einen
        Plan kaufst oder ein Coaching buchst. Grundlage ist das Schweizer Datenschutzgesetz (DSG).
      </p>

      <h2>Verantwortlich</h2>
      <p>
        {l.name}, {l.street}, {l.city}, {l.country} · <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
      </p>

      <h2>Welche Daten wir bearbeiten</h2>
      <ul>
        <li><strong>Kundenkonto:</strong> Name, E-Mail-Adresse und Passwort (nur verschlüsselt als Hash gespeichert).</li>
        <li><strong>Käufe:</strong> gekauftes Produkt, Preis, Zeitpunkt und Zahlungsstatus.</li>
        <li><strong>Coaching-Buchungen:</strong> Datum, Uhrzeit, Dauer, Zahlungsstatus und deine freiwillige Notiz zum Termin.</li>
        <li><strong>Technische Daten:</strong> Beim Aufruf der Website verarbeitet unser Hosting-Anbieter technisch notwendige Daten wie IP-Adresse, Browser und Zeitpunkt (Server-Logs).</li>
      </ul>
      <p>Wir verwenden diese Daten, um dein Konto zu führen, Käufe freizuschalten, Termine durchzuführen und dich zu deinen Bestellungen und Terminen zu kontaktieren.</p>

      <h2>Cookies und lokale Speicherung</h2>
      <p>
        Wir setzen nur technisch notwendige Cookies, damit du angemeldet bleibst. Es gibt kein Tracking und keine Werbe-Cookies. Dein
        Fortschritt im Trainingsplan (abgehakte Übungen) wird nur lokal in deinem Browser gespeichert.
      </p>

      <h2>Dienstleister</h2>
      <ul>
        <li><strong>Netlify, Inc. (USA)</strong> – Hosting der Website und Speicherung der Daten.</li>
        <li><strong>Stripe Payments Europe Ltd. (Irland)</strong> – Abwicklung von Karten- und TWINT-Zahlungen. Zahlungsdaten gibst du direkt bei Stripe ein, wir sehen sie nicht.</li>
        <li><strong>Resend, Inc. (USA)</strong> – Versand von Bestätigungs-E-Mails.</li>
        <li><strong>Anbieter des Video-Calls</strong> (z. B. Google Meet oder Zoom) – für die Durchführung des Live-Coachings; es gelten dessen Datenschutzbestimmungen.</li>
      </ul>
      <p>
        Einige Dienstleister sitzen in den USA. Die Übermittlung erfolgt auf Basis anerkannter Garantien (z. B. Swiss-U.S. Data Privacy
        Framework oder Standardvertragsklauseln).
      </p>

      <h2>Aufbewahrung</h2>
      <p>
        Kontodaten speichern wir, solange dein Konto besteht. Daten zu Käufen bewahren wir wegen gesetzlicher Aufbewahrungspflichten bis zu
        10 Jahre auf. Auf Wunsch löschen wir dein Konto.
      </p>

      <h2>Deine Rechte</h2>
      <p>
        Du kannst jederzeit Auskunft über deine Daten verlangen sowie deren Berichtigung oder Löschung beantragen. Schreib dazu an{" "}
        <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
      </p>
    </LegalPage>
  );
}
