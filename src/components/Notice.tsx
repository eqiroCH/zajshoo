import type { ReactNode } from "react";

export function Notice({ tone = "info", children }: { tone?: "info" | "ok" | "warn"; children: ReactNode }) {
  const color = tone === "ok" ? "border-ok" : tone === "warn" ? "border-warn" : "border-steel";
  return <div className={`border-l-4 ${color} bg-iron px-4 py-3 text-sm leading-relaxed`}>{children}</div>;
}
