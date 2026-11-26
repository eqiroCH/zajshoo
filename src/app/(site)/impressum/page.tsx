import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Impressum" };

export default function Impressum() {
  const l = site.legal;
  return (
    <LegalPage title="Impressum" updated="November 2026">
      <h2>Verantwortlich für diese Website</h2>
      <p>
        {site.brand}
        <br />
        {l.name}
        <br />
        {l.street}
        <br />
        {l.city}
        <br />
        {l.country}
      </p>
      <p>
        E-Mail: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
      </p>
      {l.uid ? <p>UID: {l.uid}</p> : null}
      <h2>Haftungsausschluss</h2>
      <p>
        Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für Richtigkeit, Vollständigkeit und Aktualität wird keine Gewähr
        übernommen. Für Inhalte verlinkter Websites sind ausschliesslich deren Betreiber verantwortlich.
      </p>
      <h2>Urheberrechte</h2>
      <p>
        Texte, Trainingspläne und weitere Inhalte dieser Website gehören {site.brand}. Eine Weitergabe oder Veröffentlichung ist ohne
        schriftliche Zustimmung nicht erlaubt.
      </p>
      <h2>Website</h2>
      <p>
        Umsetzung: <a href={site.eqiro} target="_blank" rel="noopener noreferrer">Eqiro</a>
      </p>
    </LegalPage>
  );
}
