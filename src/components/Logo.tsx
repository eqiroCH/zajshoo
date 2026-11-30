import Link from "next/link";

/** Wortmarke «Zajshoo» mit rotem Punkt; optional mit Bereich («Coach», «Shop»). */
export function Logo({ href, area, className = "" }: { href: string; area?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={area ? `Zajshoo ${area} – Startseite` : "Zajshoo – Startseite"}
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <span className="wordmark flex items-end text-[1.6rem] text-fg">
        Zajshoo
        <span aria-hidden className="mb-[0.12em] ml-[0.08em] inline-block size-[0.22em] rounded-full bg-accent" />
      </span>
      {area ? (
        <span className="rounded-full bg-fg px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-wider text-bg uppercase">{area}</span>
      ) : null}
    </Link>
  );
}
