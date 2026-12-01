import { plan } from "@/lib/plan";

const count = (d: (typeof plan)[number]) => d.blocks.reduce((n, b) => n + b.exercises.filter((e) => !e.optional).length, 0);
const COLORS = ["bg-volt", "bg-lilac", "bg-blush"];
// Trainingstage abwechselnd einfärben, Ruhetage neutral
const DAY_COLOR = plan.map((d, i) =>
  d.rest ? "bg-sand text-fg-faint" : `${COLORS[plan.slice(0, i).filter((x) => !x.rest).length % COLORS.length]} text-fg`,
);

/** Wochenübersicht Mo–So. `highlight` markiert z. B. den heutigen Tag. */
export function WeekSplit({ highlight, title = "Deine Woche" }: { highlight?: string; title?: string }) {
  const days = plan.filter((d) => !d.rest).length;
  return (
    <div className="card p-4 shadow-[0_24px_50px_-30px_rgb(31_26_20/0.35)] sm:p-5">
      <div className="flex items-center justify-between gap-3 px-1 pb-3">
        <p className="text-lg font-bold">{title}</p>
        <span className="chip">{days} Trainingstage</span>
      </div>
      <ol className="space-y-1.5">
        {plan.map((d, i) => {
          const active = d.key === highlight;
          return (
            <li
              key={d.key}
              className={`flex items-center gap-3.5 rounded-2xl px-2 py-2 ${active ? "bg-volt-soft ring-2 ring-volt" : ""}`}
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${active ? "bg-accent text-white" : DAY_COLOR[i]}`}>
                {d.short}
              </span>
              <span className={`min-w-0 flex-1 text-[0.95rem] ${d.rest ? "text-fg-dim" : "font-semibold"}`}>
                {d.rest ? "Ruhetag" : d.groups.join(" · ")}
              </span>
              {active ? (
                <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-extrabold text-white">Heute</span>
              ) : !d.rest ? (
                <span className="shrink-0 text-xs font-medium text-fg-dim tabular-nums">{count(d)} Übungen</span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
