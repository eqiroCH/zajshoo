import { plan } from "@/lib/plan";

/** Wochenübersicht Mo–So: Trainingstage rot markiert, Ruhetage gedimmt. */
export function WeekSplit() {
  return (
    <ol className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-7">
      {plan.map((d) => {
        const count = d.blocks.reduce((n, b) => n + b.exercises.filter((e) => !e.optional).length, 0);
        return (
          <li key={d.key} className={`flex min-h-0 flex-col gap-3 p-4 sm:min-h-64 ${d.rest ? "bg-ink" : "bg-coal"}`}>
            <div className="flex items-baseline justify-between sm:flex-col sm:items-start sm:gap-1">
              <span className={`display text-5xl ${d.rest ? "text-steel" : "text-chalk"}`}>{d.short}</span>
              <span className="text-xs font-semibold tracking-widest text-ash uppercase">{d.day}</span>
            </div>
            {d.rest ? (
              <p className="mt-auto text-sm font-semibold tracking-wide text-ash uppercase">Ruhetag</p>
            ) : (
              <>
                <ul className="flex flex-wrap gap-1.5">
                  {d.groups.map((g) => (
                    <li key={g} className="border border-steel px-2 py-0.5 text-xs font-semibold text-chalk">
                      {g}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto flex items-center gap-2 text-xs text-smoke">
                  <span className="h-1.5 w-6 bg-blood" aria-hidden />
                  {count} Übungen{d.cardio ? " · Cardio optional" : ""}
                </p>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}
