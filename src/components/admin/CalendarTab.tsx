"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { type Booking, type DayBlock, type DayHours, niceDate, slotList, toMin, fromMin, todayZurich, weekday } from "./types";

type CalBooking = Pick<Booking, "id" | "name" | "email" | "date" | "time" | "duration" | "status" | "paid" | "method">;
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
          <button type="button" onClick={() => goMonth(-1)} className="grid size-10 place-items-center text-smoke hover:text-chalk" aria-label="Vorheriger Monat">
            <ChevronLeft />
          </button>
          <p className="display text-4xl">{MONTHS[Number(month.slice(5)) - 1]} {month.slice(0, 4)}</p>
          <button type="button" onClick={() => goMonth(1)} className="grid size-10 place-items-center text-smoke hover:text-chalk" aria-label="Nächster Monat">
            <ChevronRight />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {WD.map((w) => (
            <div key={w} className="pb-1 text-center text-xs font-bold tracking-widest text-ash uppercase">{w}</div>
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
                className={`relative flex aspect-square flex-col items-start justify-between p-1.5 text-left transition-colors sm:p-2 ${
                  selected === d ? "ring-2 ring-chalk ring-inset" : ""
                } ${full ? "bg-blood/25" : closed ? "bg-ink" : "bg-iron hover:bg-steel"} ${past ? "opacity-40" : ""}`}
                style={full ? { backgroundImage: "repeating-linear-gradient(-45deg, transparent 0 6px, rgba(229,20,27,.25) 6px 8px)" } : undefined}
              >
                <span className={`text-sm font-bold tabular-nums sm:text-base ${d === today ? "text-flare" : ""}`}>{Number(d.slice(8))}</span>
                <span className="flex w-full flex-wrap gap-0.5">
                  {nBooked ? <span className="bg-ok px-1 text-[0.65rem] font-bold text-ink">{nBooked}×</span> : null}
                  {full ? <span className="text-[0.65rem] font-bold text-flare uppercase">zu</span> : partial ? <span className="size-1.5 rounded-full bg-flare" /> : null}
                </span>
              </button>
            );
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-4 text-xs text-smoke">
          <li className="flex items-center gap-1.5"><span className="size-3 bg-iron" /> Frei</li>
          <li className="flex items-center gap-1.5"><span className="size-3 bg-blood/40" /> Gesperrt</li>
          <li className="flex items-center gap-1.5"><span className="size-3 bg-ok" /> Gebucht</li>
          <li className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-flare" /> Teilweise gesperrt</li>
          <li className="flex items-center gap-1.5"><span className="size-3 border border-line bg-ink" /> Geschlossen (Öffnungszeiten)</li>
        </ul>
        {!data ? <p className="mt-4 flex items-center gap-2 text-sm text-smoke"><Loader2 size={14} className="animate-spin" /> Lade …</p> : null}
      </div>

      <div className="card p-5 sm:p-6 lg:sticky lg:top-6 lg:self-start">
        <p className="text-xs font-bold tracking-widest text-ash uppercase">Ausgewählter Tag</p>
        <h2 className="display mt-1 text-4xl">{niceDate(selected, { weekday: "long", day: "numeric", month: "long" })}</h2>
        {!sel ? (
          <p className="mt-4 text-sm text-smoke">Lade …</p>
        ) : (
          <>
            {!sel.hours.open ? (
              <p className="mt-4 text-sm text-smoke">An diesem Wochentag ist laut Öffnungszeiten geschlossen. Ändern unter «Einstellungen».</p>
            ) : (
              <>
                <label className="mt-5 flex cursor-pointer items-center justify-between gap-4 border border-line p-3">
                  <span className="font-semibold">Ganzen Tag sperren</span>
                  <input
                    type="checkbox"
                    className="size-5 accent-[#e5141b]"
                    checked={sel.block.full}
                    disabled={busy || selectedPast}
                    onChange={(e) => change({ full: e.target.checked })}
                  />
                </label>
                <div className="mt-5 flex items-center justify-between">
                  <p className="text-xs font-bold tracking-widest text-ash uppercase">Zeiten ({sel.hours.from}–{sel.hours.to})</p>
                  <div className="flex gap-3 text-xs">
                    <button type="button" className="text-smoke underline hover:text-chalk" disabled={busy || selectedPast} onClick={() => change({ times: sel.slots, blocked: true })}>alle sperren</button>
                    <button type="button" className="text-smoke underline hover:text-chalk" disabled={busy || selectedPast} onClick={() => change({ times: sel.slots, blocked: false })}>alle frei</button>
                  </div>
                </div>
                <div className={`mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-4 ${sel.block.full ? "opacity-40" : ""}`}>
                  {sel.slots.map((t) => {
                    const booking = sel.bookings.find((b) => covered(b).includes(t));
                    const blocked = sel.block.times.includes(t);
                    if (booking)
                      return (
                        <div key={t} title={`${booking.name} · ${booking.email}`} className="border border-ok bg-ok/15 px-2 py-1.5 text-center">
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
                        className={`border px-2 py-1.5 text-center transition-colors ${
                          blocked ? "border-blood bg-blood/25 text-chalk" : "border-line bg-ink hover:border-steel"
                        }`}
                      >
                        <span className="block text-sm font-bold tabular-nums">{t}</span>
                        <span className={`block text-[0.65rem] ${blocked ? "text-flare" : "text-ash"}`}>{blocked ? "gesperrt" : "frei"}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-ash">Tippe auf eine Zeit, um sie zu sperren oder wieder freizugeben. Bestehende Buchungen bleiben bestehen.</p>
              </>
            )}
            {sel.bookings.length ? (
              <div className="mt-6 border-t border-line pt-4">
                <p className="text-xs font-bold tracking-widest text-ash uppercase">Buchungen</p>
                <ul className="mt-2 space-y-2 text-sm">
                  {sel.bookings.map((b) => (
                    <li key={b.id} className="flex justify-between gap-3">
                      <span><span className="font-bold tabular-nums">{b.time}</span> · {b.name}</span>
                      <span className="text-smoke">{b.duration} Min. · {b.paid ? "bezahlt" : "offen"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
        {error ? <p role="alert" className="mt-4 text-sm text-flare">{error}</p> : null}
      </div>
    </div>
  );
}
