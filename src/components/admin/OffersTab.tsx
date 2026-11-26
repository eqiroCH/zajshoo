"use client";

import { useState } from "react";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useAdminSettings } from "./useAdminSettings";
import type { Settings } from "./types";

const SLUGS = [
  { slug: "trainingsplan", hint: "Wird im Kundenbereich als interaktiver Plan angezeigt. Ein PDF ist optional (zusätzlicher Download)." },
  { slug: "ernaehrungsplan", hint: "Wird als PDF ausgeliefert. Erst kaufbar, wenn ein PDF hochgeladen und das Produkt aktiv ist." },
] as const;

export function OffersTab() {
  const { data, draft, setDraft, save, saving, message, reload } = useAdminSettings();
  const [upload, setUpload] = useState<{ slug: string; error?: string; busy: boolean } | null>(null);

  if (!data || !draft) return <p className="flex items-center gap-2 text-smoke"><Loader2 size={16} className="animate-spin" /> Lade …</p>;

  const setProduct = (slug: keyof Settings["products"], patch: Partial<Settings["products"]["trainingsplan"]>) =>
    setDraft({ ...draft, products: { ...draft.products, [slug]: { ...draft.products[slug], ...patch } } });

  async function uploadFile(slug: string, file: File) {
    setUpload({ slug, busy: true });
    const form = new FormData();
    form.set("slug", slug);
    form.set("file", file);
    const res = await fetch("/api/admin/files", { method: "POST", body: form });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setUpload({ slug, busy: false, error: body.error ?? "Upload fehlgeschlagen" });
    setUpload(null);
    reload();
  }

  async function removeFile(slug: string) {
    if (!confirm("PDF wirklich entfernen?")) return;
    await fetch(`/api/admin/files?slug=${slug}`, { method: "DELETE" });
    reload();
  }

  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        save({ products: draft.products, coaching: draft.coaching });
      }}
    >
      {SLUGS.map(({ slug, hint }) => {
        const p = draft.products[slug];
        const file = data.files[slug];
        return (
          <fieldset key={slug} className="card p-5 sm:p-6">
            <legend className="sr-only">{p.name}</legend>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="display text-3xl">{slug === "trainingsplan" ? "Trainingsplan" : "Ernährungsplan"}</h2>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={p.active} onChange={(e) => setProduct(slug, { active: e.target.checked })} className="size-5 accent-[#e5141b]" />
                Aktiv (kaufbar)
              </label>
            </div>
            <p className="mt-1 text-sm text-ash">{hint}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-[2fr_1fr]">
              <div>
                <label className="label" htmlFor={`${slug}-name`}>Name</label>
                <input id={`${slug}-name`} className="field" value={p.name} onChange={(e) => setProduct(slug, { name: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor={`${slug}-price`}>Preis (CHF)</label>
                <input id={`${slug}-price`} className="field" type="number" min={1} step="0.05" value={p.price} onChange={(e) => setProduct(slug, { price: Number(e.target.value) })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor={`${slug}-tag`}>Kurzbeschreibung</label>
                <input id={`${slug}-tag`} className="field" value={p.tagline} onChange={(e) => setProduct(slug, { tagline: e.target.value })} />
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              {file ? (
                <>
                  <span className="inline-flex items-center gap-2 text-sm"><FileText size={16} className="text-flare" /> {file.filename} ({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
                  <button type="button" onClick={() => removeFile(slug)} className="inline-flex items-center gap-1 text-xs text-smoke hover:text-flare"><Trash2 size={14} /> entfernen</button>
                </>
              ) : (
                <span className="text-sm text-ash">Kein PDF hochgeladen.</span>
              )}
              <label className="btn btn-ghost ml-auto min-h-10 cursor-pointer text-xs">
                {upload?.slug === slug && upload.busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                {file ? "PDF ersetzen" : "PDF hochladen"}
                <input
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadFile(slug, f);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            {upload?.slug === slug && upload.error ? <p className="mt-2 text-sm text-flare">{upload.error}</p> : null}
          </fieldset>
        );
      })}

      <fieldset className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="display text-3xl">Live-Coaching</h2>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={draft.coaching.active}
              onChange={(e) => setDraft({ ...draft, coaching: { ...draft.coaching, active: e.target.checked } })}
              className="size-5 accent-[#e5141b]"
            />
            Buchbar
          </label>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {(["price30", "price60"] as const).map((k) => (
            <div key={k}>
              <label className="label" htmlFor={k}>{k === "price30" ? "30 Minuten" : "60 Minuten"} (CHF)</label>
              <input
                id={k}
                type="number"
                min={1}
                step="0.05"
                className="field"
                value={draft.coaching[k]}
                onChange={(e) => setDraft({ ...draft, coaching: { ...draft.coaching, [k]: Number(e.target.value) } })}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center gap-4">
        <button className="btn btn-primary" disabled={saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : null} Speichern</button>
        {message ? <p role="status" className={`text-sm ${message.tone === "ok" ? "text-ok" : "text-flare"}`}>{message.text}</p> : null}
      </div>
    </form>
  );
}
