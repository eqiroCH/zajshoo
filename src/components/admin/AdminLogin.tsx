"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { api } from "@/lib/client";

export function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-sm flex-col justify-center px-4">
      <Lock className="text-accent-ink" />
      <h1 className="heading mt-4 text-6xl">Admin</h1>
      <p className="mt-2 text-fg-muted">Nur für Coach Zajshoo.</p>
      {configured ? (
        <form
          className="mt-8 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const password = new FormData(e.currentTarget).get("password");
            const res = await api("/api/admin/login", { body: { password } });
            setBusy(false);
            if (!res.ok) return setError(res.data.error ?? "Fehler");
            router.refresh();
          }}
        >
          <div>
            <label htmlFor="pw" className="field-label">Passwort</label>
            <input id="pw" name="password" type="password" autoComplete="current-password" className="field" required autoFocus />
          </div>
          {error ? <p role="alert" className="text-sm text-accent-ink">{error}</p> : null}
          <button className="btn btn-primary w-full" disabled={busy}>Anmelden</button>
        </form>
      ) : (
        <p className="mt-8 border-l-4 border-warn bg-sand px-4 py-3 text-sm">
          Kein Admin-Passwort gesetzt. Lege im Hosting die Umgebungsvariable <code>ADMIN_PASSWORD</code> an und deploye neu.
        </p>
      )}
    </div>
  );
}
