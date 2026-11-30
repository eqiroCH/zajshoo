import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "AGB" };

export default function AGB() {
  return (
    <LegalPage title="AGB" updated="November 2026">
      <p>
        Diese Allgemeinen Geschäftsbedingungen gelten für alle Käufe und Buchungen auf den Websites von {site.brand}{" "}
        ({site.url.replace(/^https?:\/\//, "")} inklusive Coaching-Bereich). Anbieter ist {site.legal.name}.
      </p>

      <h2>1. Angebot</h2>
      <p>
        Angeboten werden digitale Trainings- und Ernährungspläne sowie Live-Coaching per Video-Call. Die Pläne sind allgemeine
        Empfehlungen und ersetzen keine medizinische Beratung.
      </p>

      <h2>2. Vertragsschluss und Preise</h2>
      <p>
        Der Vertrag kommt mit dem Abschluss der Bestellung bzw. Buchung zustande. Alle Preise sind in Schweizer Franken (CHF) angegeben.
      </p>

      <h2>3. Zahlung</h2>
      <p>
        Die Zahlung erfolgt online per TWINT oder Karte über Stripe oder, falls angeboten, gemäss den Zahlungsangaben, die du per E-Mail
        erhältst. Digitale Pläne werden nach Zahlungseingang freigeschaltet.
      </p>

      <h2>4. Digitale Pläne</h2>
      <p>
        Nach der Freischaltung hast du dauerhaft Zugriff im Kundenbereich. Die Pläne sind nur für den persönlichen Gebrauch bestimmt. Eine
        Weitergabe, Veröffentlichung oder ein Weiterverkauf ist nicht erlaubt. Da es sich um digitale Inhalte handelt, ist eine Rückgabe
        nach der Freischaltung ausgeschlossen.
      </p>

      <h2>5. Live-Coaching</h2>
      <p>
        Das Coaching findet zum gebuchten Termin per Video-Call statt. Den Link erhältst du vor dem Termin. Eine Verschiebung ist bis 24
        Stunden vor dem Termin kostenlos möglich, melde dich dafür per E-Mail an{" "}
        <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>. Bei späterer Absage oder Nichterscheinen besteht kein Anspruch
        auf Rückerstattung. Muss ein Termin von unserer Seite abgesagt werden, erhältst du einen Ersatztermin oder dein Geld zurück.
      </p>

      <h2>6. Gesundheit und Haftung</h2>
      <p>
        Training erfolgt auf eigene Verantwortung. Bei gesundheitlichen Beschwerden, Verletzungen oder Unsicherheit sprich vor dem Start mit
        einer Ärztin oder einem Arzt. Die Haftung ist im gesetzlich zulässigen Umfang ausgeschlossen.
      </p>

      <h2>7. Anwendbares Recht</h2>
      <p>Es gilt Schweizer Recht. Gerichtsstand ist der Sitz von {site.brand}.</p>
    </LegalPage>
  );
}
