import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="heading text-[clamp(2.6rem,6.5vw,4.2rem)]">{title}</h1>
      <p className="mt-4 text-sm text-fg-dim">Stand: {updated}</p>
      <div className="prose-legal mt-8">{children}</div>
    </div>
  );
}
