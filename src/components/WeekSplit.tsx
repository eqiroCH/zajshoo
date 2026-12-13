import { plan } from "@/lib/plan";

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
        dark ? "bg-navy text-white shadow-deep" : "card"
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-1 pb-3">
        <p className="heading text-2xl">{title}</p>
        {showCount ? <span className={`chip ${dark ? "bg-accent text-white" : ""}`}>{days} Trainingstage</span> : null}
      </div>
      <ol className="space-y-1.5">
        {plan.map((d) => {
          const active = d.key === highlight;
          const badge = active
            ? "bg-accent text-white"
            : d.rest
              ? dark
                ? "bg-navy-soft text-white/35"
                : "bg-sand text-fg-faint"
              : dark
                ? "bg-white/10 text-white"
                : "bg-navy text-white";
          return (
            <li
              key={d.key}
              className={`flex items-center gap-3.5 rounded-lg px-2 py-2 ${
                active ? (dark ? "bg-white/10 ring-2 ring-accent" : "bg-blush ring-2 ring-accent") : ""
              }`}
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-md text-sm font-black uppercase ${badge}`}>{d.short}</span>
              <span
                className={`min-w-0 flex-1 text-[0.95rem] ${
                  d.rest ? (dark ? "text-white/45" : "text-fg-dim") : "font-bold"
                }`}
              >
                {d.rest ? "Ruhetag" : d.groups.join(" · ")}
              </span>
              {active ? (
                <span className="shrink-0 rounded bg-accent px-2 py-0.5 text-[0.7rem] font-black tracking-wider text-white uppercase">Heute</span>
              ) : !d.rest ? (
                <span className={`shrink-0 text-xs font-semibold tabular-nums ${dark ? "text-white/55" : "text-fg-dim"}`}>{count(d)} Übungen</span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
