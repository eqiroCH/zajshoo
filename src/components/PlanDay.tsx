import type { PlanDay as Day } from "@/lib/plan";
import { cardioNote } from "@/lib/plan";
import { blockOffsets } from "@/lib/plan-numbers";

/** Statische Darstellung eines Trainingstags (Vorschau auf der Startseite). */
export function PlanDayPreview({ day }: { day: Day }) {
  const offsets = blockOffsets(day);
  return (
    <div className="card p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
        <h3 className="display text-4xl">{day.day}</h3>
        <p className="text-sm font-semibold text-smoke">{day.focus}</p>
      </div>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        {day.blocks.map((b, bi) => (
          <div key={bi}>
            <p className="eyebrow mb-2">
              {b.title}
              {b.note ? <span className="ml-2 tracking-normal text-ash normal-case">({b.note})</span> : null}
            </p>
            <ol className="space-y-2">
              {b.exercises.map((e, ei) => {
                return (
                  <li key={ei} className="flex gap-3 text-sm">
                    <span className="w-5 shrink-0 text-right font-bold text-ash tabular-nums">{offsets[bi] + ei + 1}</span>
                    <span>
                      <span className="font-semibold text-chalk">{e.name}</span>
                      {e.en ? <span className="text-smoke"> · {e.en}</span> : null}
                      {e.note ? <span className="block text-xs text-ash">{e.note}</span> : null}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
      {day.cardio ? <p className="mt-6 border-t border-line pt-4 text-sm text-smoke">{cardioNote}</p> : null}
    </div>
  );
}
