import Link from "next/link";

/** Das Zeichen: ein Z, dessen oberer Balken eine Krone ist. Eine Farbe (currentColor). */
export function ZMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="4 2 40 44" aria-hidden className={className} fill="currentColor">
      <path d="M6 8.5 15 14l9-11 9 11 9-5.5V19L20.5 35H42v9H6v-9l21.5-16H6z" />
    </svg>
  );
}

/** Logo: Z-Krone plus Wortmarke «zajshoo»; optional mit Bereich («Coach», «Admin»). */
export function Logo({
  href,
  area,
  className = "",
  tone = "dark",
}: {
  href: string;
  area?: string;
  className?: string;
  tone?: "dark" | "light";
}) {
  const ink = tone === "light" ? "text-chalk" : "text-fg";
  return (
    <Link
      href={href}
      aria-label={area ? `Zajshoo ${area} – Startseite` : "Zajshoo – Startseite"}
      className={`group inline-flex items-center gap-2 ${className}`}
    >
      <span className="grid size-9 place-items-center rounded-[0.7rem] bg-accent text-ink transition-transform duration-200 ease-snap group-hover:-rotate-6">
        <ZMark className="size-6" />
      </span>
      <span className={`wordmark text-[1.7rem] ${ink}`}>zajshoo</span>
      {area ? (
        <span className={`rounded-full px-2.5 py-0.5 text-[0.8rem] font-bold ${tone === "light" ? "bg-chalk/12 text-chalk" : "bg-ink text-chalk"}`}>
          {area}
        </span>
      ) : null}
    </Link>
  );
}
