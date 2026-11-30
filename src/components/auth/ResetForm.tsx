"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="card space-y-4 p-6 sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        const password = new FormData(e.currentTarget).get("password");
        setBusy(true);
        const res = await api("/api/auth/reset", { body: { token, password } });
        setBusy(false);
        if (!res.ok) return setError(res.data.error ?? "Fehler");
        router.push("/konto");
        router.refresh();
      }}
    >
      <div>
        <label className="field-label" htmlFor="password">Neues Passwort</label>
        <input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="field" />
        <p className="mt-1.5 text-xs text-fg-dim">Mindestens 8 Zeichen.</p>
      </div>
      {error ? <p role="alert" className="text-sm text-accent-ink">{error}</p> : null}
      <button className="btn btn-primary w-full" disabled={busy}>Passwort speichern</button>
    </form>
  );
}
