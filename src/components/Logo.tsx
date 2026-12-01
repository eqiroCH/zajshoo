import Link from "next/link";

/** Wortmarke «ZAJSHOO.» mit rotem Punkt; optional mit Bereich («Coach», «Admin»). */
export function Logo({ href, area, className = "" }: { href: string; area?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={area ? `Zajshoo ${area} – Startseite` : "Zajshoo – Startseite"}
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <span className="wordmark flex items-end text-[1.75rem] text-fg">
        Zajshoo
        <span
          aria-hidden
          className="mb-[0.06em] ml-[0.05em] inline-block size-[0.2em] bg-accent transition-transform group-hover:scale-125"
        />
      </span>
      {area ? (
        <span className="-skew-x-12 rounded-[0.2rem] bg-navy px-2 py-0.5 text-[0.68rem] font-black tracking-[0.12em] text-white uppercase">
          {area}
        </span>
      ) : null}
    </Link>
  );
}
