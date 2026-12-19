import type { ReactNode } from "react";

// Stern-Aufkleber (Zacken-Kreis), Pfad einmal beim Laden berechnet
const POINTS = 16;
const STAR = Array.from({ length: POINTS * 2 }, (_, i) => {
  const r = i % 2 === 0 ? 50 : 42;
  const a = (Math.PI * i) / POINTS - Math.PI / 2;
  return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
}).join(" ");

/** Runder Zacken-Aufkleber, z. B. für einen Preis. Der Rand dreht sich langsam. */
export function Burst({ children, className = "", tone = "accent" }: { children: ReactNode; className?: string; tone?: "accent" | "ink" }) {
  const fill = tone === "accent" ? "text-accent" : "text-ink";
  const ink = tone === "accent" ? "text-ink" : "text-chalk";
  return (
    <div className={`grid size-28 place-items-center ${className}`}>
      <svg viewBox="0 0 100 100" aria-hidden className={`col-start-1 row-start-1 size-full animate-spin-slow motion-reduce:animate-none ${fill}`}>
        <polygon points={STAR} fill="currentColor" />
      </svg>
      <span className={`col-start-1 row-start-1 -rotate-6 text-center text-[0.95rem] leading-tight font-extrabold tracking-tight ${ink}`}>{children}</span>
    </div>
  );
}
