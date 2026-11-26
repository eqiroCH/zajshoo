"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { FileInfo, Settings } from "./types";

export type Status = { stripe: boolean; stripeWebhook: boolean; email: boolean; adminEmail: boolean };
type Payload = { settings: Settings; files: Record<string, FileInfo>; status: Status };

export function useAdminSettings() {
  const [data, setData] = useState<Payload | null>(null);
  const [draft, setDraft] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const apply = (res: Awaited<ReturnType<typeof api<Payload>>>) => {
    if (res.ok) {
      setData(res.data);
      setDraft(structuredClone(res.data.settings));
    } else setMessage({ tone: "error", text: res.data.error ?? "Fehler beim Laden" });
  };
  const reload = () => api<Payload>("/api/admin/settings").then(apply);

  useEffect(() => {
    api<Payload>("/api/admin/settings").then(apply);
  }, []);

  async function save(partial: Partial<Settings>) {
    setSaving(true);
    setMessage(null);
    const res = await api<Payload>("/api/admin/settings", { method: "PUT", body: partial });
    setSaving(false);
    if (!res.ok) return setMessage({ tone: "error", text: res.data.error ?? "Speichern fehlgeschlagen" });
    setData(res.data);
    setDraft(structuredClone(res.data.settings));
    setMessage({ tone: "ok", text: "Gespeichert." });
  }

  return { data, draft, setDraft, save, saving, message, reload };
}
