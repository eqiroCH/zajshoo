"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { type Order, chf } from "./types";

const LABEL = { pending: "Zahlung offen", paid: "Bezahlt", cancelled: "Storniert" } as const;

export function OrdersTab() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ orders: Order[] }>("/api/admin/orders").then((res) => (res.ok ? setOrders(res.data.orders) : setError(res.data.error ?? "Fehler")));
  }, []);

  async function act(id: string, action: string) {
    setError("");
    const res = await api<{ order: Order }>("/api/admin/orders", { method: "PATCH", body: { id, action } });
    if (!res.ok) return setError(res.data.error ?? "Fehler");
    setOrders((list) => list?.map((o) => (o.id === id ? res.data.order : o)) ?? null);
  }

  // Abgebrochene Stripe-Checkouts (nie bezahlt) standardmässig ausblenden
  const list = (orders ?? []).filter((o) => showAll || o.status === "paid" || (o.status === "pending" && o.method === "manual"));
  const revenue = (orders ?? []).filter((o) => o.status === "paid").reduce((s, o) => s + o.price, 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-fg-muted">
          Umsatz Pläne: <span className="font-bold text-fg">{chf(revenue)}</span>
        </p>
        <label className="flex items-center gap-2 text-sm text-fg-muted">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} className="accent-[#e1251b]" />
          Auch abgebrochene/stornierte zeigen
        </label>
      </div>
      {error ? <p role="alert" className="mt-4 text-sm text-accent-ink">{error}</p> : null}
      {!orders ? (
        <p className="mt-6 flex items-center gap-2 text-fg-muted"><Loader2 size={16} className="animate-spin" /> Lade …</p>
      ) : list.length === 0 ? (
        <p className="mt-6 text-fg-muted">Noch keine Bestellungen.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line text-xs text-fg-dim">
              <tr>
                <th className="py-2 pr-4 font-bold">Datum</th>
                <th className="py-2 pr-4 font-bold">Kunde</th>
                <th className="py-2 pr-4 font-bold">Produkt</th>
                <th className="py-2 pr-4 font-bold">Betrag</th>
                <th className="py-2 pr-4 font-bold">Status</th>
                <th className="py-2 font-bold" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 whitespace-nowrap text-fg-muted">{new Date(o.createdAt).toLocaleDateString("de-CH")}</td>
                  <td className="py-3 pr-4">
                    <span className="font-semibold">{o.name}</span>
                    <br />
                    <a className="text-fg-muted hover:text-fg" href={`mailto:${o.email}`}>{o.email}</a>
                  </td>
                  <td className="py-3 pr-4">{o.productName}</td>
                  <td className="py-3 pr-4 tabular-nums">{chf(o.price)}</td>
                  <td className={`py-3 pr-4 font-semibold ${o.status === "paid" ? "text-ok" : o.status === "pending" ? "text-warn" : "text-fg-dim"}`}>
                    {o.status === "pending" && o.method === "stripe" ? "Checkout abgebrochen" : LABEL[o.status]}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    {o.status !== "paid" ? (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => act(o.id, "paid")}>Als bezahlt</button>
                    ) : null}
                    {o.status === "pending" ? (
                      <button type="button" className="ml-2 text-xs text-fg-muted underline hover:text-fg" onClick={() => act(o.id, "cancel")}>stornieren</button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
