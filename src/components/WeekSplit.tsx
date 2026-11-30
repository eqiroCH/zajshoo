import { plan } from "@/lib/plan";

const count = (d: (typeof plan)[number]) => d.blocks.reduce((n, b) => n + b.exercises.filter((e) => !e.optional).length, 0);

/** Wochenübersicht als ruhige Liste (Mo–So). `highlight` markiert z. B. den heutigen Tag. */
export function WeekSplit({ highlight, title = "Deine Woche" }: { highlight?: string; title?: string }) {
  const days = plan.filter((d) => !d.rest).length;
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 pb-3">
        <p className="font-semibold">{title}</p>
        <span className="chip">{days} Trainingstage</span>
      </div>
      <ol className="divide-y divide-line border-t border-line">
        {plan.map((d) => {
          const active = d.key === highlight;
          return (
            <li key={d.key} className="flex items-center gap-4 py-3">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  active ? "bg-accent text-white" : d.rest ? "bg-bg text-fg-faint" : "bg-sand text-fg"
                }`}
              >
                {d.short}
              </span>
              <span className={`min-w-0 flex-1 text-[0.95rem] ${d.rest ? "text-fg-dim" : "font-medium text-fg"}`}>
                {d.rest ? "Ruhetag" : d.groups.join(" · ")}
              </span>
              {!d.rest ? <span className="shrink-0 text-xs text-fg-dim tabular-nums">{count(d)} Übungen</span> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
