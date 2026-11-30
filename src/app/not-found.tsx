import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell variant="hub">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-center px-4 py-28 sm:px-6">
        <p className="label">Fehler 404</p>
        <h1 className="heading mt-4 text-[clamp(2.8rem,8vw,5.5rem)]">Diese Seite gibt es nicht.</h1>
        <p className="lead mt-4">Vielleicht hat sich der Link geändert.</p>
        <Link href="/" className="btn btn-dark mt-8 self-start">Zur Startseite</Link>
      </div>
    </SiteShell>
  );
}
