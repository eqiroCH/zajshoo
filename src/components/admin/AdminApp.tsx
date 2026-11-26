"use client";

import { useState } from "react";
import { CalendarDays, ClipboardList, Package, Settings2, ShoppingBag } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { CalendarTab } from "./CalendarTab";
import { BookingsTab } from "./BookingsTab";
import { OrdersTab } from "./OrdersTab";
import { OffersTab } from "./OffersTab";
import { SettingsTab } from "./SettingsTab";

const TABS = [
  { id: "kalender", label: "Kalender", icon: CalendarDays },
  { id: "buchungen", label: "Buchungen", icon: ClipboardList },
  { id: "bestellungen", label: "Bestellungen", icon: ShoppingBag },
  { id: "angebote", label: "Angebote & Preise", icon: Package },
  { id: "einstellungen", label: "Einstellungen", icon: Settings2 },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminApp() {
  const [tab, setTab] = useState<TabId>("kalender");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-5xl">Admin</h1>
        <LogoutButton url="/api/admin/logout" to="/admin" />
      </div>
      <nav className="-mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-bold tracking-wide uppercase transition-colors ${
              tab === t.id ? "border-blood text-chalk" : "border-transparent text-smoke hover:text-chalk"
            }`}
          >
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </nav>
      <div className="mt-8">
        {tab === "kalender" && <CalendarTab />}
        {tab === "buchungen" && <BookingsTab />}
        {tab === "bestellungen" && <OrdersTab />}
        {tab === "angebote" && <OffersTab />}
        {tab === "einstellungen" && <SettingsTab />}
      </div>
    </div>
  );
}
