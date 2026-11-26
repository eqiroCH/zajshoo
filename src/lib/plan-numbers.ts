import type { PlanDay } from "./plan";

/** Startnummer jedes Blocks (fortlaufende Nummerierung über den Tag). */
export function blockOffsets(day: PlanDay) {
  return day.blocks.reduce<number[]>((acc, _b, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + day.blocks[i - 1].exercises.length);
    return acc;
  }, []);
}
