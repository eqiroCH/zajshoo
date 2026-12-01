"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ url = "/api/auth/logout", to = "/" }: { url?: string; to?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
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
