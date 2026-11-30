"use client";

import { Check, Loader2, X } from "lucide-react";
import { useAdminSettings } from "./useAdminSettings";
import { fromMin } from "./types";

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const NAMES = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const TIMES = Array.from({ length: 49 }, (_, i) => fromMin(i * 30));

export function SettingsTab() {
  const { data, draft, setDraft, save, saving, message } = useAdminSettings();
  if (!data || !draft) return <p className="flex items-center gap-2 text-fg-muted"><Loader2 size={16} className="animate-spin" /> Lade …</p>;

  const setHours = (i: number, patch: Partial<(typeof draft.hours)[number]>) => {
    const hours = draft.hours.map((h, j) => (j === i ? { ...h, ...patch } : h));
    setDraft({ ...draft, hours });
  };

  const status = [
    { ok: data.status.stripe, label: "Stripe (Karte & TWINT)", off: "Nicht verbunden – Zahlungen laufen manuell (Rechnung/TWINT)." },
    { ok: data.status.stripeWebhook, label: "Stripe-Webhook", off: "Fehlt – Zahlungen werden nur über die Erfolgsseite bestätigt." },
    { ok: data.status.email, label: "E-Mail-Versand (Resend)", off: "Nicht eingerichtet – es werden keine Bestätigungen verschickt." },
    { ok: data.status.adminEmail, label: "Benachrichtigungen an dich", off: "ADMIN_EMAIL fehlt." },
  ];

  return (
    <form
      className="grid gap-8 lg:grid-cols-[1.3fr_1fr]"
      onSubmit={(e) => {
        e.preventDefault();
        save({ hours: draft.hours, leadHours: draft.leadHours, horizonDays: draft.horizonDays, manualPaymentNote: draft.manualPaymentNote });
      }}
    >
      <div className="space-y-8">
        <fieldset className="card p-5 sm:p-6">
          <h2 className="heading text-2xl">Buchbare Zeiten</h2>
          <p className="mt-1 text-sm text-fg-dim">Standard pro Wochentag. Einzelne Tage oder Zeiten sperrst du im Kalender.</p>
          <ul className="mt-5 divide-y divide-line">
            {ORDER.map((i) => {
              const h = draft.hours[i];
              return (
                <li key={i} className="flex flex-wrap items-center gap-3 py-3">
                  <label className="flex w-36 items-center gap-2 font-semibold">
                    <input type="checkbox" checked={h.open} onChange={(e) => setHours(i, { open: e.target.checked })} className="size-5 accent-[#e1251b]" />
                    {NAMES[i]}
                  </label>
                  {h.open ? (
                    <div className="flex items-center gap-2 text-sm">
                      <select aria-label={`${NAMES[i]} von`} className="field min-h-10 w-auto py-1.5" value={h.from} onChange={(e) => setHours(i, { from: e.target.value })}>
                        {TIMES.slice(0, -1).map((t) => <option key={t}>{t}</option>)}
                      </select>
                      <span className="text-fg-dim">bis</span>
                      <select aria-label={`${NAMES[i]} bis`} className="field min-h-10 w-auto py-1.5" value={h.to} onChange={(e) => setHours(i, { to: e.target.value })}>
                        {TIMES.slice(1).map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                  ) : (
                    <span className="text-sm text-fg-dim">geschlossen</span>
                  )}
                </li>
              );
            })}
          </ul>
        </fieldset>

        <fieldset className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <label className="field-label" htmlFor="lead">Vorlaufzeit (Stunden)</label>
            <input id="lead" type="number" min={0} max={336} className="field" value={draft.leadHours} onChange={(e) => setDraft({ ...draft, leadHours: Number(e.target.value) })} />
            <p className="mt-1 text-xs text-fg-dim">So viele Stunden vorher muss gebucht werden.</p>
          </div>
          <div>
            <label className="field-label" htmlFor="horizon">Buchbar im Voraus (Tage)</label>
            <input id="horizon" type="number" min={1} max={365} className="field" value={draft.horizonDays} onChange={(e) => setDraft({ ...draft, horizonDays: Number(e.target.value) })} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="note">Hinweis bei manueller Zahlung</label>
            <textarea id="note" rows={3} className="field" value={draft.manualPaymentNote} onChange={(e) => setDraft({ ...draft, manualPaymentNote: e.target.value })} />
            <p className="mt-1 text-xs text-fg-dim">Wird angezeigt und gemailt, solange Stripe nicht verbunden ist.</p>
          </div>
        </fieldset>

        <div className="flex items-center gap-4">
          <button className="btn btn-primary" disabled={saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : null} Speichern</button>
          {message ? <p role="status" className={`text-sm ${message.tone === "ok" ? "text-ok" : "text-accent-ink"}`}>{message.text}</p> : null}
        </div>
      </div>

      <aside className="card h-fit p-5 sm:p-6">
        <h2 className="heading text-2xl">Verbindungen</h2>
        <ul className="mt-4 space-y-4">
          {status.map((s) => (
            <li key={s.label} className="flex gap-3">
              {s.ok ? <Check size={18} className="mt-0.5 shrink-0 text-ok" /> : <X size={18} className="mt-0.5 shrink-0 text-warn" />}
              <div>
                <p className="font-semibold">{s.label}</p>
                {!s.ok ? <p className="text-sm text-fg-dim">{s.off}</p> : null}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-fg-dim">Schlüssel werden als Umgebungsvariablen im Hosting gesetzt (siehe README).</p>
      </aside>
    </form>
  );
}
