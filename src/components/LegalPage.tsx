import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="display text-[clamp(3rem,9vw,5.5rem)]">{title}</h1>
      <p className="mt-3 text-sm text-ash">Stand: {updated}</p>
      <div className="prose-legal mt-8">{children}</div>
    </div>
  );
}
