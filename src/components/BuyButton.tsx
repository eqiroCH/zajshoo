"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { useSiteHref } from "@/components/SiteProvider";

export function BuyButton({ slug, label, disabled }: { slug: string; label: string; disabled?: boolean }) {
  const router = useRouter();
  const siteHref = useSiteHref();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setBusy(true);
    setError("");
    const res = await api<{ url?: string; redirect?: string }>("/api/checkout/product", { body: { slug } });
    if (res.status === 401) {
      router.push(`/konto?weiter=${encodeURIComponent(siteHref("coach", `/plaene/${slug}`))}`);
      return;
    }
    if (!res.ok) {
      setError(res.data.error ?? "Etwas ist schiefgelaufen.");
      setBusy(false);
      return;
    }
    if (res.data.url) window.location.assign(res.data.url);
    else if (res.data.redirect) router.push(res.data.redirect);
  }

  return (
    <div>
      <button type="button" onClick={buy} disabled={busy || disabled} className="btn btn-primary w-full">
        {busy ? <Loader2 size={18} className="animate-spin" /> : null}
        {label}
        {!busy ? <ArrowRight size={18} /> : null}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-accent-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
