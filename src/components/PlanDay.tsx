import type { PlanDay as Day } from "@/lib/plan";
import { cardioNote } from "@/lib/plan";
import { blockOffsets } from "@/lib/plan-numbers";

/** Statische Darstellung eines Trainingstags (Vorschau). */
export function PlanDayPreview({ day }: { day: Day }) {
  const offsets = blockOffsets(day);
  return (
    <div className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-5">
        <h3 className="heading text-3xl">{day.day}</h3>
        <p className="text-sm text-fg-muted">{day.focus}</p>
      </div>
      <div className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
        {day.blocks.map((b, bi) => (
          <div key={bi}>
            <p className="label mb-3">
              {b.title}
              {b.note ? <span className="ml-1.5 tracking-normal normal-case">· {b.note}</span> : null}
            </p>
            <ol className="space-y-2.5">
              {b.exercises.map((e, ei) => (
                <li key={ei} className="flex gap-3 text-[0.95rem]">
                  <span className="w-5 shrink-0 text-right text-fg-faint tabular-nums">{offsets[bi] + ei + 1}</span>
                  <span>
                    <span className="font-medium text-fg">{e.name}</span>
                    {e.en ? <span className="text-fg-dim"> · {e.en}</span> : null}
                    {e.note ? <span className="block text-sm text-fg-dim">{e.note}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      {day.cardio ? <p className="mt-7 border-t border-line pt-4 text-sm text-fg-muted">{cardioNote}</p> : null}
    </div>
  );
}
