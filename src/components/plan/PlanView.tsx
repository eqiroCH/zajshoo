"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Printer, RotateCcw } from "lucide-react";
import type { PlanDay } from "@/lib/plan";
import { blockOffsets } from "@/lib/plan-numbers";

const STORAGE_KEY = "zj-plan-checks-v1";

const EVENT = "zj-plan-checks";

function read() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

function write(next: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function PlanView({ plan, cardioNote, todayKey }: { plan: PlanDay[]; cardioNote: string; todayKey: string }) {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  const checks = useMemo<Record<string, boolean>>(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }, [raw]);
  const [active, setActive] = useState(todayKey);

  function toggle(id: string) {
    write({ ...checks, [id]: !checks[id] });
  }

  function resetDay(dayKey: string) {
    write(Object.fromEntries(Object.entries(checks).filter(([k]) => !k.startsWith(`${dayKey}:`))));
  }

  return (
    <div>
      <div className="no-print sticky top-[4.75rem] z-30 -mx-4 flex gap-1 overflow-x-auto border-b border-line bg-bg/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        {plan.map((d) => (
          <a
            key={d.key}
            href={`#tag-${d.key}`}
            onClick={() => setActive(d.key)}
            className={`min-w-11 shrink-0 rounded-full px-3 py-1.5 text-center text-[0.95rem] font-bold transition-colors ${
              active === d.key ? "bg-accent text-white shadow-[0_3px_0_var(--color-accent-deep)]" : d.rest ? "text-fg-faint hover:bg-sand" : "text-fg-muted hover:bg-volt hover:text-fg"
            }`}
          >
            {d.short}
          </a>
        ))}
        <button type="button" onClick={() => window.print()} className="ml-auto hidden items-center gap-2 px-3 text-sm text-fg-muted hover:text-fg sm:flex">
          <Printer size={16} /> Als PDF speichern
        </button>
      </div>

      <div className="mt-8 space-y-6">
        {plan.map((d) => {
          const offsets = blockOffsets(d);
          const ids: string[] = [];
          d.blocks.forEach((b, bi) => b.exercises.forEach((_, ei) => ids.push(`${d.key}:${bi}:${ei}`)));
          const done = ids.filter((id) => checks[id]).length;
          return (
            <section key={d.key} id={`tag-${d.key}`} className={`card print-plain print-break scroll-mt-36 p-5 sm:p-7 ${d.rest ? "opacity-70" : ""}`}>
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
                <div>
                  <h2 className="heading text-3xl">{d.day}</h2>
                  <p className="mt-1 text-sm font-semibold text-fg-muted">{d.focus}</p>
                </div>
                {!d.rest ? (
                  <div className="no-print flex items-center gap-4">
                    <span className="flex items-center gap-2.5">
                      <span aria-hidden className="h-2.5 w-20 overflow-hidden rounded-full bg-sand sm:w-28">
                        <span className="block h-full rounded-full bg-volt-deep transition-[width] duration-300" style={{ width: `${(done / ids.length) * 100}%` }} />
                      </span>
                      <span className="text-sm font-semibold text-fg-muted tabular-nums">
                        {done === ids.length ? "Geschafft! 💪" : `${done}/${ids.length} erledigt`}
                      </span>
                    </span>
                    {done ? (
                      <button type="button" onClick={() => resetDay(d.key)} className="inline-flex items-center gap-1 text-xs text-fg-dim hover:text-fg">
                        <RotateCcw size={14} /> zurücksetzen
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
              {d.rest ? (
                <p className="mt-4 text-fg-muted">Ruhetag. Erholung gehört zum Plan.</p>
              ) : (
                <div className="mt-5 grid gap-6 md:grid-cols-2">
                  {d.blocks.map((b, bi) => (
                    <div key={bi}>
                      <p className="label mb-2">
                        {b.title}
                        {b.note ? <span className="ml-2 tracking-normal text-fg-dim normal-case">({b.note})</span> : null}
                      </p>
                      <ul className="space-y-1">
                        {b.exercises.map((e, ei) => {
                          const n = offsets[bi] + ei + 1;
                          const id = `${d.key}:${bi}:${ei}`;
                          const checked = !!checks[id];
                          return (
                            <li key={id}>
                              <label className={`flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-volt-soft ${checked ? "opacity-55" : ""}`}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggle(id)}
                                  className="mt-0.5 size-5 shrink-0 accent-[#ee2a1e]"
                                />
                                <span className="w-5 shrink-0 text-right text-sm font-bold text-fg-dim tabular-nums">{n}</span>
                                <span className="text-sm">
                                  <span className={`font-medium ${checked ? "line-through" : ""}`}>{e.name}</span>
                                  {e.en ? <span className="text-fg-muted"> · {e.en}</span> : null}
                                  {e.optional ? <span className="text-fg-dim"> (optional)</span> : null}
                                  {e.note ? <span className="block text-xs text-fg-dim">{e.note}</span> : null}
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              {d.cardio ? <p className="mt-5 border-t border-line pt-4 text-sm text-fg-muted">{cardioNote}</p> : null}
            </section>
          );
        })}
      </div>
      <button type="button" onClick={() => window.print()} className="no-print btn btn-ghost mt-8 w-full sm:hidden">
        <Printer size={18} /> Als PDF speichern
      </button>
    </div>
  );
}
