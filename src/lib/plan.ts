// Zajshoos Trainingsplan (5-Tage-Split). Inhalt 1:1 aus seinem Plan übernommen.
export type Exercise = { name: string; en?: string; note?: string; optional?: boolean };
export type Block = { title: string; note?: string; exercises: Exercise[] };
export type PlanDay = {
  key: string;
  day: string;
  short: string;
  focus: string;
  groups: string[];
  blocks: Block[];
  cardio: boolean;
  rest?: boolean;
};

const BAUCH: Block = {
  title: "Bauch",
  exercises: [{ name: "Bauchtraining", note: "individuell nach Wahl" }],
};

const CARDIO_NOTE = "Optional: 30 Minuten Cardio nach dem Krafttraining";

export const plan: PlanDay[] = [
  {
    key: "mo",
    day: "Montag",
    short: "Mo",
    focus: "Brust, Schulter, Trizeps & Bauch",
    groups: ["Brust", "Schulter", "Trizeps", "Bauch"],
    cardio: true,
    blocks: [
      {
        title: "Vor dem Gym",
        note: "optional",
        exercises: [{ name: "Mindestens 100 Liegestütze", en: "Push-ups", optional: true }],
      },
      {
        title: "Brust",
        exercises: [
          { name: "Dips" },
          { name: "Butterfly-Maschine", en: "Chest Fly" },
          { name: "Schrägbankdrücken", en: "Incline Bench Press" },
        ],
      },
      {
        title: "Schulter",
        exercises: [
          { name: "Schulterpresse", en: "Shoulder Press" },
          { name: "Seitenheben", en: "Lateral Raises" },
          { name: "Reverse Butterfly", en: "Rear Delt Fly" },
        ],
      },
      {
        title: "Trizeps",
        exercises: [
          { name: "Trizeps-Pushdown am Kabelturm mit Seil", en: "Rope Pushdown" },
          { name: "Overhead Extension am Kabelturm mit Seil", en: "Overhead Rope Extension" },
        ],
      },
      BAUCH,
    ],
  },
  {
    key: "di",
    day: "Dienstag",
    short: "Di",
    focus: "Rücken & Bizeps",
    groups: ["Rücken", "Bizeps"],
    cardio: true,
    blocks: [
      {
        title: "Start",
        exercises: [{ name: "Klimmzüge", en: "Pull-ups" }],
      },
      {
        title: "Bizeps & Unterarm",
        exercises: [
          {
            name: "Curls am Kabelturm mit gerader Stange",
            en: "Straight Bar Cable Curls",
            note: "oder normale Curls",
          },
          { name: "Hammer Curls" },
          { name: "Handgelenk-Roller", en: "Wrist Roller", note: "Seil mit Gewicht auf- und abrollen" },
        ],
      },
      {
        title: "Rücken",
        exercises: [
          { name: "Latziehen", en: "Lat Pulldown" },
          { name: "Rudern", en: "Rows", note: "eine Variante nach Wahl" },
          { name: "Rückenstrecker", en: "Back Extensions", note: "für den unteren Rücken" },
        ],
      },
    ],
  },
  {
    key: "mi",
    day: "Mittwoch",
    short: "Mi",
    focus: "Beine & Bauch",
    groups: ["Beine", "Bauch"],
    cardio: true,
    blocks: [
      {
        title: "Beine",
        note: "insgesamt 3–5 Übungen, je nach Bedarf",
        exercises: [
          { name: "Beinpresse", en: "Leg Press" },
          { name: "Beinbeuger", en: "Leg Curl", note: "Bein nach hinten ziehen" },
          { name: "Beinstrecker", en: "Leg Extension", note: "Bein nach vorne strecken" },
          { name: "Weitere Beinübung", optional: true },
          { name: "Weitere Beinübung", optional: true },
        ],
      },
      BAUCH,
    ],
  },
  {
    key: "do",
    day: "Donnerstag",
    short: "Do",
    focus: "Brust & Rücken",
    groups: ["Brust", "Rücken"],
    cardio: true,
    blocks: [
      {
        title: "Aufwärmen",
        exercises: [
          { name: "Liegestütze", en: "Push-ups" },
          { name: "Klimmzüge", en: "Pull-ups" },
        ],
      },
      {
        title: "Brust",
        exercises: [
          { name: "Dips" },
          { name: "Butterfly-Maschine", en: "Chest Fly" },
          { name: "Schrägbankdrücken", en: "Incline Bench Press" },
        ],
      },
      {
        title: "Rücken",
        exercises: [
          { name: "Latziehen", en: "Lat Pulldown" },
          { name: "Rudern", en: "Rows" },
          { name: "Rückenstrecker", en: "Back Extensions" },
        ],
      },
    ],
  },
  {
    key: "fr",
    day: "Freitag",
    short: "Fr",
    focus: "Arme, Schulter & Bauch",
    groups: ["Bizeps", "Schulter", "Trizeps", "Bauch"],
    cardio: true,
    blocks: [
      {
        title: "Bizeps & Unterarm",
        exercises: [
          { name: "Bizeps-Curls", en: "Biceps Curls" },
          { name: "Hammer Curls" },
          { name: "Handgelenk-Roller", en: "Wrist Roller" },
        ],
      },
      {
        title: "Schulter",
        exercises: [
          { name: "Seitenheben", en: "Lateral Raises" },
          { name: "Schulterpresse", en: "Shoulder Press" },
          { name: "Reverse Butterfly", en: "Rear Delt Fly" },
        ],
      },
      {
        title: "Trizeps",
        exercises: [
          { name: "Trizeps-Pushdown am Kabelturm mit Seil", en: "Rope Pushdown" },
          { name: "Overhead Extension am Kabelturm mit Seil", en: "Overhead Rope Extension" },
        ],
      },
      BAUCH,
    ],
  },
  { key: "sa", day: "Samstag", short: "Sa", focus: "Ruhetag", groups: [], blocks: [], cardio: false, rest: true },
  { key: "so", day: "Sonntag", short: "So", focus: "Ruhetag", groups: [], blocks: [], cardio: false, rest: true },
];

export const cardioNote = CARDIO_NOTE;

/** Anzahl verschiedener Übungen (ohne Platzhalter und individuelles Bauchtraining). */
export const distinctExercises = (() => {
  const names = new Set<string>();
  for (const d of plan)
    for (const b of d.blocks)
      for (const e of b.exercises) {
        if (e.name.startsWith("Weitere") || e.name === "Bauchtraining") continue;
        names.add((e.en ?? e.name).toLowerCase());
      }
  return names.size;
})();

export const exerciseTicker = [
  "Dips",
  "Schrägbankdrücken",
  "Klimmzüge",
  "Latziehen",
  "Beinpresse",
  "Hammer Curls",
  "Schulterpresse",
  "Seitenheben",
  "Rope Pushdown",
  "Rückenstrecker",
  "Reverse Butterfly",
  "Wrist Roller",
];
