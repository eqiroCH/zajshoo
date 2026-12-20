"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, Video } from "lucide-react";
import { api } from "@/lib/client";
import { type Booking, bookingLabel, chf, niceDate } from "./types";
import { topicLabel } from "@/lib/topics";

type Filter = "upcoming" | "past" | "cancelled";

export function BookingsTab() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [now, setNow] = useState(0);
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ bookings: Booking[] }>("/api/admin/bookings").then((res) => {
      if (res.ok) {
        setBookings(res.data.bookings);
        setNow(Date.now());
      } else setError(res.data.error ?? "Fehler");
    });
  }, []);

  async function act(id: string, action: string, extra: Record<string, unknown> = {}) {
    setError("");
    const res = await api<{ booking: Booking }>("/api/admin/bookings", { method: "PATCH", body: { id, action, ...extra } });
    if (!res.ok) return setError(res.data.error ?? "Fehler");
    setBookings((list) => list?.map((b) => (b.id === id ? res.data.booking : b)) ?? null);
  }

  const list = (bookings ?? []).filter((b) => {
    const end = new Date(b.start).getTime() + b.duration * 60_000;
    if (filter === "cancelled") return b.status === "cancelled";
    if (b.status === "cancelled") return false;
    return filter === "upcoming" ? end > now : end <= now;
  });
  if (filter === "past") list.reverse();

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {([
          ["upcoming", "Anstehend"],
          ["past", "Vergangen"],
          ["cancelled", "Storniert"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-colors ${filter === id ? "border-accent bg-accent text-ink" : "border-line-strong bg-surface text-fg-muted hover:text-fg"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? <p role="alert" className="mt-4 text-sm text-accent-ink">{error}</p> : null}
      {!bookings ? (
        <p className="mt-6 flex items-center gap-2 text-fg-muted"><Loader2 size={16} className="animate-spin" /> Lade …</p>
      ) : list.length === 0 ? (
        <p className="mt-6 text-fg-muted">Keine Buchungen.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((b) => (
            <BookingRow key={b.id} b={b} act={act} />
          ))}
        </ul>
      )}
    </div>
  );
}

function BookingRow({ b, act }: { b: Booking; act: (id: string, action: string, extra?: Record<string, unknown>) => Promise<void> }) {
  const [link, setLink] = useState(b.meetingLink ?? "");
  const [busy, setBusy] = useState(false);
  const run = async (action: string, extra?: Record<string, unknown>) => {
    setBusy(true);
    await act(b.id, action, extra);
    setBusy(false);
  };
  const cancelled = b.status === "cancelled";

  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className={`text-xs font-bold tracking-widest uppercase ${b.status === "confirmed" ? "text-ok" : cancelled ? "text-fg-dim" : "text-warn"}`}>
            {bookingLabel(b)}
            {b.paid && b.status !== "confirmed" ? " · bezahlt" : ""}
          </p>
          <p className="mt-1 text-lg font-bold">
            {niceDate(b.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {b.time} Uhr
          </p>
          <p className="text-sm text-fg-muted">
            {topicLabel(b.topic)} · {b.duration} Min. · {chf(b.price)} · {b.method === "stripe" ? "Stripe" : "Rechnung/TWINT"}
          </p>
        </div>
        <div className="text-sm sm:text-right">
          <p className="font-semibold">{b.name}</p>
          <a href={`mailto:${b.email}`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg"><Mail size={14} /> {b.email}</a>
        </div>
      </div>
      {b.note ? <p className="mt-3 rounded-lg bg-sand px-3 py-2 text-sm text-fg-muted">{b.note}</p> : null}
      {!cancelled ? (
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 lg:flex-row lg:items-end lg:justify-between">
          <form
            className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              run("link", { meetingLink: link, notify: true });
            }}
          >
            <div className="flex-1">
              <label className="field-label" htmlFor={`link-${b.id}`}>Video-Call-Link</label>
              <input id={`link-${b.id}`} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://meet.google.com/…" className="field min-h-10 py-2 text-sm" />
            </div>
            <button className="btn btn-ghost btn-sm" disabled={busy}>
              <Video size={14} /> Speichern & senden
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {b.status === "pending" ? (
              <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => run("confirm")}>Bestätigen</button>
            ) : null}
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => run(b.paid ? "unpaid" : "paid")}>
              {b.paid ? "Als unbezahlt" : "Als bezahlt"}
            </button>
            <button
              type="button"
              className="btn btn-sm border border-accent/50 text-accent-ink hover:border-accent"
              disabled={busy}
              onClick={() => {
                if (!confirm(`Termin von ${b.name} am ${b.date} um ${b.time} stornieren? Der Slot wird wieder frei.`)) return;
                const notify = confirm("Kunde per E-Mail über die Absage informieren?");
                run("cancel", { notify });
              }}
            >
              Stornieren
            </button>
          </div>
        </div>
      ) : null}
      {cancelled && b.paid ? (
        <p className="mt-3 text-sm text-warn">Bezahlt, aber storniert: Rückerstattung prüfen (in Stripe bzw. manuell).</p>
      ) : null}
    </li>
  );
}
