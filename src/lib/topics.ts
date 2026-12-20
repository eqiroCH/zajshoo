/** Wofür ein Coaching-Termin gebucht wird. Geteilt zwischen Buchung, Konto, Admin und E-Mails. */
export const TOPICS = [
  { id: "training", label: "Training", hint: "Technik, Übungen, Form" },
  { id: "plan", label: "Trainingsplan", hint: "Plan besprechen und anpassen" },
  { id: "life", label: "Lifecoaching", hint: "Ziele, Mindset, Alltag" },
  { id: "other", label: "Etwas anderes", hint: "Sag's in der Notiz" },
] as const;

export type TopicId = (typeof TOPICS)[number]["id"];

export function isTopic(v: unknown): v is TopicId {
  return TOPICS.some((t) => t.id === v);
}

/** Alte Buchungen ohne Thema heissen weiter «Live-Coaching». */
export function topicLabel(id?: string) {
  return TOPICS.find((t) => t.id === id)?.label ?? "Live-Coaching";
}
