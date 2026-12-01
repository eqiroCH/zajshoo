import Link from "next/link";

/** Wortmarke «zajshoo.» mit rotem Punkt; optional mit Bereich («Coach», «Admin»). */
export function Logo({ href, area, className = "" }: { href: string; area?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={area ? `Zajshoo ${area} – Startseite` : "Zajshoo – Startseite"}
      className={`group inline-flex items-center gap-2 ${className}`}
    >
      <span className="wordmark flex items-end text-[1.55rem] text-fg lowercase">
        zajshoo
        <span
          aria-hidden
          className="mb-[0.1em] ml-[0.06em] inline-block size-[0.24em] rounded-full bg-accent transition-transform group-hover:scale-125"
        />
      </span>
      {area ? (
        <span className="-rotate-3 rounded-full bg-volt px-2 py-0.5 text-[0.7rem] font-extrabold tracking-wide text-fg uppercase shadow-[0_2px_0_var(--color-volt-deep)]">
          {area}
        </span>
      ) : null}
    </Link>
  );
}
