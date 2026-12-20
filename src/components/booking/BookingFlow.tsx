"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, ClipboardList, Compass, Dumbbell, Loader2, MessageCircle, X } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { api, chfClient } from "@/lib/client";
import { TOPICS, topicLabel, type TopicId } from "@/lib/topics";

const TOPIC_ICONS: Record<TopicId, typeof Dumbbell> = {
  training: Dumbbell,
  plan: ClipboardList,
  life: Compass,
  other: MessageCircle,
};

type Props = {
  prices: { 30: number; 60: number };
  user: { name: string; email: string } | null;
  online: boolean;
  today: string;
  horizonDays: number;
};

const WD = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function addDays(date: string, n: number) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
function monthOf(date: string) {
  return date.slice(0, 7);
}
function shiftMonth(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + n, 1));
  return dt.toISOString().slice(0, 7);
}
function longDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("de-CH", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** Kalender: Tag anklicken → Popup mit Thema, Dauer, Uhrzeit, (Login) und Buchen. */
export function BookingFlow({ prices, user, online, today, horizonDays }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState(monthOf(today));
  const [loadedDays, setLoadedDays] = useState<{ month: string; days: Record<string, "open" | "closed"> } | null>(null);
  const loadingDays = loadedDays?.month !== month;
  const days = loadedDays?.month === month ? loadedDays.days : {};
  const [date, setDate] = useState<string | null>(null);
  const [topic, setTopic] = useState<TopicId>("training");
  const [duration, setDuration] = useState<30 | 60>(30);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const lastDay = addDays(today, horizonDays);
  const minMonth = monthOf(today);
  const maxMonth = monthOf(lastDay);

  useEffect(() => {
    let cancelled = false;
    api<{ days: Record<string, "open" | "closed"> }>(`/api/availability?month=${month}`).then((res) => {
      if (cancelled) return;
      setLoadedDays({ month, days: res.ok ? res.data.days : {} });
    });
    return () => {
      cancelled = true;
    };
  }, [month]);

  const slotRequest = useRef(0);
  function loadSlots(d: string, dur: 30 | 60) {
    const req = ++slotRequest.current;
    setTime(null);
    setSlots(null);
    api<{ slots: string[] }>(`/api/slots?date=${d}&duration=${dur}`).then((res) => {
      if (req === slotRequest.current) setSlots(res.ok ? res.data.slots : []);
    });
  }

  function openDay(d: string) {
    setDate(d);
    setError("");
    loadSlots(d, duration);
    dialog.current?.showModal();
  }
  function closeDay() {
    dialog.current?.close();
  }
  function onClosed() {
    setTime(null);
    setError("");
  }
  function pickDuration(d: 30 | 60) {
    setDuration(d);
    if (date) loadSlots(date, d);
  }

  const grid = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1));
    const offset = (first.getUTCDay() + 6) % 7; // Montag = 0
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cells: (string | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= count; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);
    while (cells.length % 7) cells.push(null);
    return cells;
  }, [month]);

  async function book() {
    if (!date || !time) return;
    setBusy(true);
    setError("");
    const res = await api<{ url?: string; redirect?: string }>("/api/checkout/booking", {
      body: { duration, date, time, note, topic },
    });
    if (!res.ok) {
      setBusy(false);
      setError(res.data.error ?? "Etwas ist schiefgelaufen.");
      if (res.status === 409) loadSlots(date, duration);
      return;
    }
    if (res.data.url) window.location.assign(res.data.url);
    else if (res.data.redirect) {
      router.push(res.data.redirect);
      router.refresh();
    }
  }

  const price = prices[duration];

  return (
    <>
      {/* KALENDER */}
      <div className="card p-4 shadow-lift sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(month, -1))}
            disabled={month <= minMonth}
            className="btn btn-ghost btn-sm btn-icon disabled:opacity-25"
            aria-label="Vorheriger Monat"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
          <p className="heading text-[1.7rem] whitespace-nowrap sm:text-4xl" aria-live="polite">
            {MONTHS[Number(month.slice(5)) - 1]} <span className="text-fg-faint">{month.slice(0, 4)}</span>
          </p>
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(month, 1))}
            disabled={month >= maxMonth}
            className="btn btn-ghost btn-sm btn-icon disabled:opacity-25"
            aria-label="Nächster Monat"
          >
            <ChevronRight size={20} strokeWidth={2.5} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center sm:gap-2.5">
          {WD.map((w) => (
            <div key={w} className="pb-1 text-xs font-extrabold text-fg-dim">
              {w}
            </div>
          ))}
          {grid.map((d, i) => {
            if (!d) return <div key={i} />;
            const open = days[d] === "open";
            const past = d < today;
            const selected = d === date;
            return (
              <button
                key={d}
                type="button"
                disabled={!open || loadingDays}
                onClick={() => openDay(d)}
                aria-label={`${longDate(d)}${open ? ", freie Zeiten ansehen" : ", nicht buchbar"}`}
                className={`h-12 rounded-xl text-lg font-bold tabular-nums transition-[transform,box-shadow,background-color,color] duration-150 ease-snap sm:h-16 sm:text-xl ${
                  selected
                    ? "bg-accent text-ink shadow-[0_3px_0_var(--color-accent-deep)]"
                    : open
                      ? "cursor-pointer bg-glow text-fg shadow-[0_3px_0_var(--color-glow-deep)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-glow-deep)] active:translate-y-0.5 active:shadow-none"
                      : past
                        ? "text-fg-faint/60"
                        : "text-fg-faint line-through decoration-2"
                } ${d === today && !selected ? "ring-2 ring-fg ring-offset-2 ring-offset-surface" : ""}`}
              >
                {Number(d.slice(8))}
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-bold text-fg-muted">
          {loadingDays ? (
            <span className="flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Lade freie Tage …
            </span>
          ) : (
            <>
              <span className="flex items-center gap-2">
                <span className="size-3.5 rounded-[0.3rem] bg-glow shadow-[0_2px_0_var(--color-glow-deep)]" /> Frei, antippen
              </span>
              <span className="flex items-center gap-2">
                <span className="text-fg-faint line-through decoration-2">12</span> Nicht buchbar
              </span>
            </>
          )}
        </div>
      </div>

      {/* POPUP */}
      <dialog
        ref={dialog}
        onClose={onClosed}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDay();
        }}
        aria-labelledby="slot-title"
        className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-[1.75rem] bg-surface p-0 text-fg backdrop:bg-ink/65 backdrop:backdrop-blur-sm open:animate-sheet sm:m-auto sm:max-w-lg sm:rounded-[1.75rem]"
      >
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b-2 border-line px-5 pt-5 pb-4 sm:px-6">
            <div>
              <p className="eyebrow">Live-Coaching per Video</p>
              <h2 id="slot-title" className="heading mt-2 text-3xl sm:text-4xl">
                {date ? longDate(date) : ""}
              </h2>
            </div>
            <button type="button" onClick={closeDay} className="btn btn-ghost btn-sm btn-icon shrink-0" aria-label="Schliessen">
              <X size={20} strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            <div>
              <p className="mb-3 text-sm font-bold">Worum geht&apos;s?</p>
              <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Thema">
                {TOPICS.map((t) => {
                  const Icon = TOPIC_ICONS[t.id];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={topic === t.id}
                      onClick={() => setTopic(t.id)}
                      className="tile flex items-start gap-2.5 px-3 py-3 text-left"
                    >
                      <Icon size={19} strokeWidth={2.25} className="mt-0.5 shrink-0" />
                      <span className="min-w-0">
                        <span className="block leading-tight font-bold">{t.label}</span>
                        <span className="mt-0.5 block text-xs leading-snug text-fg-dim">{t.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
            <p className="mb-3 text-sm font-bold">Dauer</p>
            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Dauer">
              {([30, 60] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={duration === d}
                  onClick={() => pickDuration(d)}
                  className="tile flex flex-col items-start px-4 py-3 text-left sm:flex-row sm:items-baseline sm:justify-between"
                >
                  <span className="whitespace-nowrap">
                    <span className="heading text-3xl">{d}</span> <span className="text-sm font-bold">Min.</span>
                  </span>
                  <span className="text-sm font-bold whitespace-nowrap">{chfClient(prices[d])}</span>
                </button>
              ))}
            </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-bold">
                Uhrzeit <span className="font-medium text-fg-dim">· Schweizer Zeit</span>
              </p>
              {slots === null ? (
                <p className="flex items-center gap-2 py-4 text-fg-muted">
                  <Loader2 size={16} className="animate-spin" /> Lade freie Zeiten …
                </p>
              ) : slots.length === 0 ? (
                <div className="rounded-lg bg-sand p-4">
                  <p className="font-semibold">An diesem Tag ist für {duration} Minuten nichts mehr frei.</p>
                  <button type="button" onClick={closeDay} className="btn btn-ghost btn-sm mt-3">
                    Anderen Tag wählen
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slots.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTime(t)}
                      aria-pressed={time === t}
                      className="tile min-h-12 text-base font-bold tabular-nums"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {time && !user ? (
              <div className="rounded-lg border-2 border-line p-4">
                <p className="mb-4 text-sm font-semibold text-fg-muted">
                  Letzter Schritt: kurz anmelden oder ein Konto erstellen, damit dir der Termin gehört.
                </p>
                <AuthForm initialMode="register" compact onSuccess={() => undefined} />
              </div>
            ) : null}

            {time && user ? (
              <details className="group">
                <summary className="cursor-pointer list-none text-sm font-bold text-fg-muted hover:text-fg [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">+ </span>Notiz an Zajshoo (optional)
                </summary>
                <textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  className="field mt-3"
                  placeholder={topic === "life" ? "z. B. Ziel für die nächsten Wochen, was dich gerade beschäftigt …" : topic === "other" ? "Worum soll es gehen?" : "z. B. Technik beim Schrägbankdrücken, Fragen zum Plan …"}
                  aria-label="Notiz an Zajshoo"
                />
              </details>
            ) : null}
          </div>

          <div className="border-t-2 border-line bg-bg px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-sm font-semibold text-fg-muted">
                {topicLabel(topic)} · {duration} Min.{time ? ` · ${time} Uhr` : " · Zeit wählen"}
              </p>
              <p className="heading shrink-0 text-3xl whitespace-nowrap">{chfClient(price)}</p>
            </div>
            {error ? (
              <p role="alert" className="mt-2 text-sm font-semibold text-accent-ink">
                {error}
              </p>
            ) : null}
            <button type="button" onClick={book} disabled={!user || !time || busy} className="btn btn-primary mt-3 w-full">
              {busy ? <Loader2 size={18} className="animate-spin" /> : null}
              {!time ? "Uhrzeit wählen" : !user ? "Erst anmelden" : online ? "Weiter zur Zahlung" : "Termin anfragen"}
              {!busy && time && user ? <ArrowRight size={18} strokeWidth={2.5} /> : null}
            </button>
            <p className="mt-2 text-center text-xs text-fg-dim">
              {online ? "TWINT oder Karte. Der Termin ist 30 Minuten für dich reserviert." : "Die Zahlungsangaben bekommst du per E-Mail."}
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
