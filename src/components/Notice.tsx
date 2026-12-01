import type { ReactNode } from "react";

export function Notice({ tone = "info", children }: { tone?: "info" | "ok" | "warn"; children: ReactNode }) {
  const styles = {
    info: "border-line bg-surface",
    ok: "border-[#cfe5d7] bg-[#eef6f1]",
    warn: "border-[#efdcb9] bg-[#fbf3e4]",
  }[tone];
  const dot = { info: "bg-fg-dim", ok: "bg-ok", warn: "bg-warn" }[tone];
  return (
    <div className={`flex gap-3 rounded-2xl border-2 px-4 py-3 text-sm leading-relaxed ${styles}`}>
      <span aria-hidden className={`mt-[0.45rem] size-2 shrink-0 rounded-full ${dot}`} />
      <div>{children}</div>
    </div>
  );
}
