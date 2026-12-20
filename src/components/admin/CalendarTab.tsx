"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { topicLabel } from "@/lib/topics";
import { type Booking, type DayBlock, type DayHours, niceDate, slotList, toMin, fromMin, todayZurich, weekday } from "./types";

type CalBooking = Pick<Booking, "id" | "name" | "email" | "date" | "time" | "duration" | "topic" | "status" | "paid" | "method">;
type Data = { hours: DayHours[]; blocks: Record<string, DayBlock>; bookings: CalBooking[] };

const WD = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function shiftMonth(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** Welche 30-Minuten-Slots eine Buchung belegt */
function covered(b: CalBooking) {
  const start = toMin(b.time);
  return Array.from({ length: b.duration / 30 }, (_, i) => fromMin(start + i * 30));
}

export function CalendarTab() {
  const today = todayZurich();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [loaded, setLoaded] = useState<{ month: string; data: Data } | null>(null);
  const [selected, setSelected] = useState<string>(today);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const data = loaded?.month === month ? loaded.data : null;

  useEffect(() => {
    let cancelled = false;
    api<Data>(`/api/admin/calendar?month=${month}`).then((res) => {
      if (cancelled) return;
      if (res.ok) setLoaded({ month, data: res.data });
      else setError(res.data.error ?? "Konnte Kalender nicht laden");
    });
    return () => {
      cancelled = true;
    };
  }, [month]);

  function goMonth(n: number) {
    const m = shiftMonth(month, n);
    setMonth(m);
    setSelected(today.startsWith(m) ? today : `${m}-01`);
  }

  const grid = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cells: (string | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= count; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);
    while (cells.length % 7) cells.push(null);
    return cells;
  }, [month]);

  async function change(body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    const res = await api<{ block: DayBlock }>("/api/admin/calendar", { body: { date: selected, ...body } });
    setBusy(false);
    if (!res.ok) return setError(res.data.error ?? "Fehler");
    setLoaded((l) => (l ? { ...l, data: { ...l.data, blocks: { ...l.data.blocks, [selected]: res.data.block } } } : l));
  }

  const dayInfo = (date: string) => {
    if (!data) return null;
    const hours = data.hours[weekday(date)];
    const block = data.blocks[date] ?? { full: false, times: [] };
    const bookings = data.bookings.filter((b) => b.date === date);
    return { hours, block, bookings, slots: slotList(hours) };
  };

  const sel = data && selected.startsWith(month) ? dayInfo(selected) : null;
  const selectedPast = selected < today;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <button type="button" onClick={() => goMonth(-1)} className="grid size-10 place-items-center text-fg-muted hover:text-fg" aria-label="Vorheriger Monat">
            <ChevronLeft />
          </button>
          <p className="text-xl font-semibold">{MONTHS[Number(month.slice(5)) - 1]} {month.slice(0, 4)}</p>
          <button type="button" onClick={() => goMonth(1)} className="grid size-10 place-items-center text-fg-muted hover:text-fg" aria-label="Nächster Monat">
            <ChevronRight />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {WD.map((w) => (
            <div key={w} className="pb-1 text-center text-xs font-bold tracking-widest text-fg-dim uppercase">{w}</div>
          ))}
          {grid.map((d, i) => {
            if (!d) return <div key={i} />;
            const info = dayInfo(d);
            const past = d < today;
            const closed = info ? !info.hours.open : false;
            const full = info?.block.full;
            const partial = info && !full && info.block.times.some((t) => info.slots.includes(t));
            const nBooked = info?.bookings.length ?? 0;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelected(d)}
                aria-pressed={selected === d}
                className={`relative flex aspect-square flex-col items-start justify-between rounded-xl p-1.5 text-left transition-colors sm:p-2 ${
                  selected === d ? "ring-2 ring-fg ring-inset" : ""
                } ${full ? "bg-accent/25" : closed ? "bg-bg" : "bg-sand hover:bg-sand-deep"} ${past ? "opacity-40" : ""}`}
                style={full ? { backgroundImage: "repeating-linear-gradient(-45deg, transparent 0 6px, rgba(229,20,27,.25) 6px 8px)" } : undefined}
              >
                <span className={`text-sm font-bold tabular-nums sm:text-base ${d === today ? "text-accent-ink" : ""}`}>{Number(d.slice(8))}</span>
                <span className="flex w-full flex-wrap gap-0.5">
                  {nBooked ? <span className="rounded-full bg-ok px-1.5 text-[0.65rem] font-bold text-white">{nBooked}×</span> : null}
                  {full ? <span className="text-[0.65rem] font-bold text-accent-ink uppercase">zu</span> : partial ? <span className="size-1.5 rounded-full bg-accent" /> : null}
                </span>
              </button>
            );
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-4 text-xs text-fg-muted">
          <li className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-sand" /> Frei</li>
          <li className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-accent/40" /> Gesperrt</li>
          <li className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-ok" /> Gebucht</li>
          <li className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-accent" /> Teilweise gesperrt</li>
          <li className="flex items-center gap-1.5"><span className="size-3 rounded-full border border-line-strong bg-bg" /> Geschlossen (Öffnungszeiten)</li>
        </ul>
        {!data ? <p className="mt-4 flex items-center gap-2 text-sm text-fg-muted"><Loader2 size={14} className="animate-spin" /> Lade …</p> : null}
      </div>

      <div className="card p-5 sm:p-6 lg:sticky lg:top-6 lg:self-start">
        <p className="text-xs font-bold tracking-widest text-fg-dim uppercase">Ausgewählter Tag</p>
        <h2 className="heading mt-1 text-3xl">{niceDate(selected, { weekday: "long", day: "numeric", month: "long" })}</h2>
        {!sel ? (
          <p className="mt-4 text-sm text-fg-muted">Lade …</p>
        ) : (
          <>
            {!sel.hours.open ? (
              <p className="mt-4 text-sm text-fg-muted">An diesem Wochentag ist laut Öffnungszeiten geschlossen. Ändern unter «Einstellungen».</p>
            ) : (
              <>
                <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line p-3">
                  <span className="font-semibold">Ganzen Tag sperren</span>
                  <input
                    type="checkbox"
                    className="size-5 accent-[#e1251b]"
                    checked={sel.block.full}
                    disabled={busy || selectedPast}
                    onChange={(e) => change({ full: e.target.checked })}
                  />
                </label>
                <div className="mt-5 flex items-center justify-between">
                  <p className="text-xs font-bold tracking-widest text-fg-dim uppercase">Zeiten ({sel.hours.from}–{sel.hours.to})</p>
                  <div className="flex gap-3 text-xs">
                    <button type="button" className="text-fg-muted underline hover:text-fg" disabled={busy || selectedPast} onClick={() => change({ times: sel.slots, blocked: true })}>alle sperren</button>
                    <button type="button" className="text-fg-muted underline hover:text-fg" disabled={busy || selectedPast} onClick={() => change({ times: sel.slots, blocked: false })}>alle frei</button>
                  </div>
                </div>
                <div className={`mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4 ${sel.block.full ? "opacity-40" : ""}`}>
                  {sel.slots.map((t) => {
                    const booking = sel.bookings.find((b) => covered(b).includes(t));
                    const blocked = sel.block.times.includes(t);
                    if (booking)
                      return (
                        <div key={t} title={`${booking.name} · ${booking.email}`} className="rounded-lg border border-ok bg-ok/10 px-2 py-1.5 text-center">
                          <span className="block text-sm font-bold tabular-nums">{t}</span>
                          <span className="block truncate text-[0.65rem] text-ok">{booking.name.split(" ")[0]}</span>
                        </div>
                      );
                    return (
                      <button
                        key={t}
                        type="button"
                        disabled={busy || sel.block.full || selectedPast}
                        onClick={() => change({ time: t, blocked: !blocked })}
                        className={`rounded-lg border px-2 py-1.5 text-center transition-colors ${
                          blocked ? "border-accent bg-accent/25 text-fg" : "border-line bg-bg hover:border-line-strong"
                        }`}
                      >
                        <span className="block text-sm font-bold tabular-nums">{t}</span>
                        <span className={`block text-[0.65rem] ${blocked ? "text-accent-ink" : "text-fg-dim"}`}>{blocked ? "gesperrt" : "frei"}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-fg-dim">Tippe auf eine Zeit, um sie zu sperren oder wieder freizugeben. Bestehende Buchungen bleiben bestehen.</p>
              </>
            )}
            {sel.bookings.length ? (
              <div className="mt-6 border-t border-line pt-4">
                <p className="text-xs font-bold tracking-widest text-fg-dim uppercase">Buchungen</p>
                <ul className="mt-2 space-y-2 text-sm">
                  {sel.bookings.map((b) => (
                    <li key={b.id} className="flex justify-between gap-3">
                      <span><span className="font-bold tabular-nums">{b.time}</span> · {b.name}</span>
                      <span className="text-fg-muted">{topicLabel(b.topic)} · {b.duration} Min. · {b.paid ? "bezahlt" : "offen"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
        {error ? <p role="alert" className="mt-4 text-sm text-accent-ink">{error}</p> : null}
      </div>
    </div>
  );
}
