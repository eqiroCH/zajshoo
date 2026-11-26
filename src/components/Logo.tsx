import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="Coach Zajshoo – Startseite" className={`group inline-flex items-end gap-1.5 leading-none ${className}`}>
      <span className="mb-[0.2em] text-[0.62rem] font-bold tracking-[0.28em] text-smoke uppercase">Coach</span>
      <span className="display relative text-[1.7rem] text-chalk">
        Zajshoo
        <span aria-hidden className="absolute -right-2.5 -bottom-0.5 h-[0.55em] w-1.5 skew-x-[-18deg] bg-blood transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
