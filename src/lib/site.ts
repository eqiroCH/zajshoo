import { ROOT_DOMAIN } from "./sites";

// Stammdaten der Websites. Felder mit «TODO» vor dem Livegang ausfüllen
// (Impressum ist in der Schweiz für kommerzielle Websites Pflicht).
const SITE_URL = (process.env.SITE_URL ?? "https://coach-zajshoo.netlify.app").replace(/\/$/, "");
const HUB_URL = ROOT_DOMAIN ? `https://${ROOT_DOMAIN}` : SITE_URL;

export const site = {
  /** Dachmarke (zajshoo.ch) */
  brand: "Zajshoo",
  /** Coaching-Bereich (coach.zajshoo.ch) */
  coachBrand: "Coach Zajshoo",
  claim: "Training & Coaching",
  description:
    "Coach Zajshoo: Trainingsplan, Ernährungsplan und Live-Coaching per Video. Klarer Plan, direkte Betreuung. Bezahlen in CHF.",
  hubDescription: "Zajshoo – Training, Coaching und bald mehr. Alles an einem Ort.",
  /** Haupt-URL (Dachseite) – Basis für geteilte Seiten wie /konto in E-Mails */
  url: HUB_URL,
  /** Basis-URL des Coaching-Bereichs */
  coachUrl: ROOT_DOMAIN ? `https://coach.${ROOT_DOMAIN}` : `${SITE_URL}/coach`,
  contact: {
    email: "TODO@zajshoo.ch",
  },
  socials: {
    // Profil-Links eintragen, leere Einträge werden nicht angezeigt
    tiktok: "https://www.tiktok.com/@zajshoo",
    instagram: "https://www.instagram.com/zajshoo/",
  },
  legal: {
    name: "TODO Vorname Nachname",
    street: "TODO Strasse Nr.",
    city: "TODO PLZ Ort",
    country: "Schweiz",
    uid: "", // falls im Handelsregister eingetragen
  },
  eqiro: "https://eqiro.ch",
} as const;
