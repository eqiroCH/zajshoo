"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ url = "/api/auth/logout", to = "/" }: { url?: string; to?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg"
      onClick={async () => {
        await fetch(url, { method: "POST" });
        router.push(to);
        router.refresh();
      }}
    >
      <LogOut size={16} /> Abmelden
    </button>
  );
}
