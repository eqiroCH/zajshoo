"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/client";

type Mode = "login" | "register" | "forgot";

export function AuthForm({
  next = "/konto",
  initialMode = "login",
  compact = false,
  onSuccess,
}: {
  next?: string;
  initialMode?: Mode;
  compact?: boolean;
  /** Statt Weiterleitung: Seite bleibt, Server-Daten werden neu geladen */
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());
    setBusy(true);
    setError("");
    const url = mode === "login" ? "/api/auth/login" : mode === "register" ? "/api/auth/register" : "/api/auth/forgot";
    const res = await api(url, { body });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.error ?? "Etwas ist schiefgelaufen.");
      return;
    }
    if (mode === "forgot") {
      setSent(true);
      return;
    }
    if (onSuccess) {
      onSuccess();
      router.refresh();
      return;
    }
    router.push(next);
    router.refresh();
  }

  const tabs: { id: Mode; label: string }[] = [
    { id: "login", label: "Anmelden" },
    { id: "register", label: "Konto erstellen" },
  ];

  return (
    <div className={compact ? "" : "card p-6 sm:p-8"}>
      {mode !== "forgot" ? (
        <div role="tablist" className="mb-6 grid grid-cols-2 gap-1 rounded-[0.7rem] bg-sand p-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={mode === t.id}
              onClick={() => {
                setMode(t.id);
                setError("");
              }}
              className={`min-h-11 rounded-md text-[0.8rem] font-extrabold tracking-[0.05em] uppercase transition-[background-color,color,box-shadow] ${
                mode === t.id ? "bg-surface text-fg shadow-[0_3px_0_var(--color-line-strong)]" : "text-fg-muted hover:bg-surface/60 hover:text-fg"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      ) : (
        <h2 className="mb-2 text-xl font-bold">Passwort vergessen</h2>
      )}

      {mode === "forgot" && sent ? (
        <p className="text-fg-muted">
          Falls es ein Konto mit dieser E-Mail gibt, ist der Link zum Zurücksetzen unterwegs. Schau auch im Spam-Ordner nach.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          {mode === "register" ? (
            <div>
              <label className="field-label" htmlFor="name">Name</label>
              <input id="name" name="name" className="field" autoComplete="name" required minLength={2} maxLength={100} />
            </div>
          ) : null}
          {mode === "forgot" ? (
            <p className="text-sm text-fg-muted">Gib die E-Mail deines Kontos ein. Du bekommst einen Link, um ein neues Passwort zu setzen.</p>
          ) : null}
          <div>
            <label className="field-label" htmlFor="email">E-Mail</label>
            <input id="email" name="email" type="email" className="field" autoComplete="email" required />
          </div>
          {mode !== "forgot" ? (
            <div>
              <label className="field-label" htmlFor="password">Passwort</label>
              <input
                id="password"
                name="password"
                type="password"
                className="field"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                required
                minLength={8}
              />
              {mode === "register" ? <p className="mt-1.5 text-xs text-fg-dim">Mindestens 8 Zeichen.</p> : null}
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="text-sm text-accent-ink">{error}</p>
          ) : null}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? <Loader2 size={18} className="animate-spin" /> : null}
            {mode === "login" ? "Anmelden" : mode === "register" ? "Konto erstellen" : "Link senden"}
          </button>
          {mode === "register" ? (
            <p className="text-xs leading-relaxed text-fg-dim">
              Mit dem Erstellen des Kontos akzeptierst du die <a href="/agb" className="underline">AGB</a> und die{" "}
              <a href="/datenschutz" className="underline">Datenschutzerklärung</a>.
            </p>
          ) : null}
        </form>
      )}

      <div className="mt-5 text-center text-sm">
        {mode === "login" ? (
          <button type="button" className="link text-fg-muted" onClick={() => { setMode("forgot"); setError(""); }}>
            Passwort vergessen?
          </button>
        ) : mode === "forgot" ? (
          <button type="button" className="link text-fg-muted" onClick={() => { setMode("login"); setSent(false); setError(""); }}>
            Zurück zur Anmeldung
          </button>
        ) : null}
      </div>
    </div>
  );
}
