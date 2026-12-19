import type { PlanDay as Day } from "@/lib/plan";
import { cardioNote } from "@/lib/plan";
import { blockOffsets } from "@/lib/plan-numbers";
import { ChevronDown } from "lucide-react";

type Props = {
  day: Day;
  /** Auf dem Handy nur so viele Blöcke offen zeigen, den Rest zum Aufklappen. */
  mobileBlocks?: number;
};

/** Statische Darstellung eines Trainingstags (Vorschau). */
export function PlanDayPreview({ day, mobileBlocks }: Props) {
  const offsets = blockOffsets(day);
  const fold = mobileBlocks && day.blocks.length > mobileBlocks ? mobileBlocks : null;
  const rest = fold ? day.blocks.slice(fold) : [];
  const restCount = rest.reduce((n, b) => n + b.exercises.length, 0);

  const block = (bi: number) => {
    const b = day.blocks[bi];
    return (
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
    );
  };
  const all = day.blocks.map((_, bi) => block(bi));

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-5">
        <h3 className="heading text-3xl">{day.day}</h3>
        <p className="text-sm text-fg-muted">{day.focus}</p>
      </div>
      {fold ? (
        <>
          {/* Handy: erste Blöcke offen, der Rest klappt auf */}
          <div className="mt-6 grid gap-y-7 sm:hidden">
            {all.slice(0, fold)}
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg bg-glow-soft px-4 py-3 text-sm font-extrabold [&::-webkit-details-marker]:hidden">
                <span>
                  {rest.map((b) => b.title).join(", ")}
                  <span className="font-semibold text-fg-dim"> ({restCount} Übungen)</span>
                </span>
                <ChevronDown aria-hidden size={18} strokeWidth={2.5} className="shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-6 grid gap-y-7">{all.slice(fold)}</div>
            </details>
          </div>
          <div className="mt-6 hidden gap-x-10 gap-y-7 sm:grid sm:grid-cols-2">{all}</div>
        </>
      ) : (
        <div className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">{all}</div>
      )}
      {day.cardio ? <p className="mt-7 border-t border-line pt-4 text-sm text-fg-muted">{cardioNote}</p> : null}
    </div>
  );
}
