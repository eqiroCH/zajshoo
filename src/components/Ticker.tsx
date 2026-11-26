import { exerciseTicker } from "@/lib/plan";

export function Ticker() {
  const items = [...exerciseTicker, ...exerciseTicker];
  return (
    <div className="overflow-hidden border-y border-line bg-coal py-4" aria-hidden>
      <div className="animate-ticker flex w-max gap-8 whitespace-nowrap">
        {items.map((name, i) => (
          <span key={i} className="display flex items-center gap-8 text-3xl text-smoke sm:text-4xl">
            {name}
            <span className="text-blood">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}
