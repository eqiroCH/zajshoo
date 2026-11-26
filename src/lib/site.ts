// Stammdaten der Website. Felder mit «TODO» vor dem Livegang ausfüllen
// (Impressum ist in der Schweiz für kommerzielle Websites Pflicht).
export const site = {
  brand: "Coach Zajshoo",
  shortBrand: "Zajshoo",
  claim: "Training & Coaching",
  description:
    "Coach Zajshoo: Trainingsplan, Ernährungsplan und Live-Coaching per Video. Klarer Plan, direkte Betreuung. Bezahlen in CHF.",
  url: process.env.SITE_URL ?? "https://coach-zajshoo.netlify.app",
  contact: {
    email: "TODO@coach-zajshoo.ch",
  },
  socials: {
    // Profil-Links eintragen, leere Einträge werden nicht angezeigt
    tiktok: "",
    instagram: "",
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
