import { plan } from "@/lib/plan";
import { Crown } from "./Crown";

const count = (d: (typeof plan)[number]) => d.blocks.reduce((n, b) => n + b.exercises.filter((e) => !e.optional).length, 0);

/** Wochenübersicht Mo–So. `highlight` markiert z. B. den heutigen Tag, `dark` für die Tafel-Optik. */
/** `showCount={false}` blendet die Zahl der Trainingstage aus (z. B. wenn sie daneben schon steht). */
export function WeekSplit({
  highlight,
  title = "Deine Woche",
  dark = false,
  showCount = true,
}: {
  highlight?: string;
  title?: string;
  dark?: boolean;
  showCount?: boolean;
}) {
  const days = plan.filter((d) => !d.rest).length;
  return (
    <div
      className={`rounded-[var(--radius-card)] p-4 sm:p-5 ${
        dark ? "bg-ink text-chalk shadow-deep" : "card text-fg shadow-deep"
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-1 pb-3">
        <p className="heading text-2xl">{title}</p>
        {showCount ? <span className={`chip ${dark ? "bg-accent text-ink" : ""}`}>{days} Trainingstage</span> : null}
      </div>
      <ol className="space-y-1.5">
        {plan.map((d) => {
          const active = d.key === highlight;
          const badge = active
            ? "bg-accent text-ink"
            : d.rest
              ? dark
                ? "bg-ink-soft text-chalk/35"
                : "bg-sand text-fg-faint"
              : dark
                ? "bg-chalk/10 text-chalk"
                : "bg-ink text-chalk";
          return (
            <li
              key={d.key}
              className={`flex items-center gap-3.5 rounded-xl px-2 py-2 ${
                active ? (dark ? "bg-chalk/10 ring-2 ring-accent" : "bg-blush ring-2 ring-accent") : ""
              }`}
            >
              <span className={`relative grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${badge}`}>
                {active ? <Crown className="absolute -top-3.5 left-1/2 w-6 -translate-x-1/2 -rotate-6 text-accent-ink" /> : null}
                {d.short}
              </span>
              <span
                className={`min-w-0 flex-1 text-[0.95rem] ${
                  d.rest ? (dark ? "text-chalk/45" : "text-fg-dim") : "font-semibold"
                }`}
              >
                {d.rest ? "Ruhetag" : d.groups.join(" · ")}
              </span>
              {active ? (
                <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-ink">Heute</span>
              ) : !d.rest ? (
                <span className={`shrink-0 text-xs font-semibold tabular-nums ${dark ? "text-chalk/55" : "text-fg-dim"}`}>{count(d)} Übungen</span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
