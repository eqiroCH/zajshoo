import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-24 sm:px-6">
        <p className="eyebrow">404</p>
        <h1 className="display mt-3 text-[clamp(4rem,14vw,10rem)]">Falsche Übung.</h1>
        <p className="mt-4 text-lg text-smoke">Diese Seite gibt es nicht.</p>
        <Link href="/" className="btn btn-primary mt-8 self-start">Zur Startseite</Link>
      </main>
      <Footer />
    </>
  );
}
