"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { api, chfClient } from "@/lib/client";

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

export function BookingFlow({ prices, user, online, today, horizonDays }: Props) {
  const router = useRouter();
  const [duration, setDuration] = useState<30 | 60 | null>(null);
  const [month, setMonth] = useState(monthOf(today));
  const [loadedDays, setLoadedDays] = useState<{ month: string; days: Record<string, "open" | "closed"> } | null>(null);
  const loadingDays = loadedDays?.month !== month;
  const days = loadedDays?.month === month ? loadedDays.days : {};
  const [date, setDate] = useState<string | null>(null);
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
  function pickDuration(d: 30 | 60) {
    setDuration(d);
    if (date) loadSlots(date, d);
  }
  function pickDate(d: string) {
    setDate(d);
    if (duration) loadSlots(d, duration);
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
    if (!duration || !date || !time) return;
    setBusy(true);
    setError("");
    const res = await api<{ url?: string; redirect?: string }>("/api/checkout/booking", {
      body: { duration, date, time, note },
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

  const stepCls = "border-t border-line pt-8";
  const price = duration ? prices[duration] : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="space-y-10">
        {/* 1 – Dauer */}
        <section aria-labelledby="s1">
          <StepTitle n={1} id="s1">Wie lange?</StepTitle>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {([30, 60] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={duration === d}
                aria-label={`${d} Minuten, ${chfClient(prices[d])}`}
                onClick={() => pickDuration(d)}
                className={`flex flex-col items-start rounded-2xl border p-5 text-left transition-colors sm:p-6 ${
                  duration === d ? "border-accent bg-blush ring-1 ring-accent" : "border-line bg-surface hover:border-line-strong"
                }`}
              >
                <span className="heading text-5xl">{d}</span>
                <span className="text-sm text-fg-muted">Minuten</span>
                <span className="mt-4 text-lg font-semibold">{chfClient(prices[d])}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 2 – Tag */}
        <section aria-labelledby="s2" className={`${stepCls} ${duration ? "" : "pointer-events-none opacity-40"}`}>
          <StepTitle n={2} id="s2">Welcher Tag?</StepTitle>
          <div className="mt-5 card p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMonth(shiftMonth(month, -1))}
                disabled={month <= minMonth}
                className="grid size-10 place-items-center rounded-full text-fg-muted hover:bg-sand hover:text-fg disabled:opacity-25"
                aria-label="Vorheriger Monat"
              >
                <ChevronLeft />
              </button>
              <p className="text-lg font-semibold" aria-live="polite">
                {MONTHS[Number(month.slice(5)) - 1]} {month.slice(0, 4)}
              </p>
              <button
                type="button"
                onClick={() => setMonth(shiftMonth(month, 1))}
                disabled={month >= maxMonth}
                className="grid size-10 place-items-center rounded-full text-fg-muted hover:bg-sand hover:text-fg disabled:opacity-25"
                aria-label="Nächster Monat"
              >
                <ChevronRight />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WD.map((w) => (
                <div key={w} className="pb-2 text-xs font-semibold text-fg-dim">{w}</div>
              ))}
              {grid.map((d, i) => {
                if (!d) return <div key={i} />;
                const open = days[d] === "open";
                const selected = d === date;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!open || loadingDays}
                    onClick={() => pickDate(d)}
                    aria-pressed={selected}
                    aria-label={longDate(d)}
                    className={`aspect-square rounded-full text-base font-semibold tabular-nums transition-colors ${
                      selected
                        ? "bg-accent text-white"
                        : open
                          ? "bg-sand text-fg hover:bg-sand-deep"
                          : "text-fg-faint"
                    } ${d === today && !selected ? "ring-1 ring-fg ring-inset" : ""}`}
                  >
                    {Number(d.slice(8))}
                  </button>
                );
              })}
            </div>
            {loadingDays ? <p className="mt-3 text-center text-xs text-fg-dim">Lade freie Tage …</p> : null}
          </div>
        </section>

        {/* 3 – Uhrzeit */}
        <section aria-labelledby="s3" className={`${stepCls} ${date && duration ? "" : "pointer-events-none opacity-40"}`}>
          <StepTitle n={3} id="s3">Welche Uhrzeit?</StepTitle>
          {date ? <p className="mt-2 text-sm text-fg-muted">{longDate(date)} · Schweizer Zeit</p> : null}
          <div className="mt-5">
            {date && slots === null ? (
              <p className="flex items-center gap-2 text-fg-muted"><Loader2 size={16} className="animate-spin" /> Lade freie Zeiten …</p>
            ) : slots && slots.length === 0 ? (
              <p className="text-fg-muted">An diesem Tag ist leider nichts mehr frei. Wähl einen anderen Tag.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {(slots ?? []).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTime(t)}
                    aria-pressed={time === t}
                    className={`min-h-12 rounded-full border text-base font-semibold tabular-nums transition-colors ${
                      time === t ? "border-accent bg-accent text-white" : "border-line bg-surface hover:border-line-strong"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 4 – Abschliessen */}
        <section aria-labelledby="s4" className={`${stepCls} ${time ? "" : "pointer-events-none opacity-40"}`}>
          <StepTitle n={4} id="s4">{user ? "Fast geschafft" : "Wer bist du?"}</StepTitle>
          <div className="mt-5">
            {user ? (
              <div className="space-y-4">
                <p className="text-sm text-fg-muted">
                  Angemeldet als <span className="font-semibold text-fg">{user.name}</span> ({user.email})
                </p>
                <div>
                  <label htmlFor="note" className="field-label">Worum soll es gehen? (optional)</label>
                  <textarea
                    id="note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={1000}
                    rows={3}
                    className="field"
                    placeholder="z. B. Technik beim Schrägbankdrücken, Fragen zum Plan …"
                  />
                </div>
              </div>
            ) : (
              <div className="max-w-md">
                <p className="mb-4 text-sm text-fg-muted">Melde dich an oder erstelle schnell ein Konto, damit wir dir die Bestätigung schicken können.</p>
                <AuthForm initialMode="register" compact onSuccess={() => undefined} />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Zusammenfassung */}
      <aside className="lg:sticky lg:top-24">
        <div className="card p-6">
          <p className="font-semibold">Deine Buchung</p>
          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Dauer" value={duration ? `${duration} Minuten` : "–"} />
            <Row label="Tag" value={date ? longDate(date) : "–"} />
            <Row label="Uhrzeit" value={time ? `${time} Uhr` : "–"} />
            <Row label="Format" value="Live per Video-Call" />
          </dl>
          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
            <span className="text-sm font-semibold text-fg-muted">Total</span>
            <span className="heading text-4xl">{price ? chfClient(price) : "–"}</span>
          </div>
          {error ? <p role="alert" className="mt-4 text-sm text-accent-ink">{error}</p> : null}
          <button
            type="button"
            onClick={book}
            disabled={!user || !duration || !date || !time || busy}
            className="btn btn-primary mt-5 w-full"
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : null}
            {online ? "Weiter zur Zahlung" : "Termin anfragen"}
            {!busy ? <ArrowRight size={18} /> : null}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-fg-dim">
            {online
              ? "Bezahlen mit TWINT oder Karte. Der Termin ist für 30 Minuten für dich reserviert."
              : "Dein Termin wird reserviert. Die Zahlungsangaben bekommst du per E-Mail."}
          </p>
        </div>
      </aside>
    </div>
  );
}

function StepTitle({ n, id, children }: { n: number; id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-fg text-sm font-bold text-bg">{n}</span>
      <span className="heading text-2xl sm:text-3xl">{children}</span>
    </h2>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
