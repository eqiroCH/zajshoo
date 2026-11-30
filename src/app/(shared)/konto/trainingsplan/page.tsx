import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { PlanView } from "@/components/plan/PlanView";
import { getCurrentUser } from "@/lib/auth";
import { productFile } from "@/lib/files";
import { cardioNote, plan } from "@/lib/plan";
import { hasPaid } from "@/lib/records";
import { todayZurich, weekdayOf } from "@/lib/time";
import { href } from "@/lib/site-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dein Trainingsplan", robots: { index: false } };

export default async function PlanPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/konto?weiter=/konto/trainingsplan");
  if (!(await hasPaid(user.email, "trainingsplan"))) redirect(await href("coach", "/plaene/trainingsplan"));
  const pdf = await productFile("trainingsplan");
  const keys = ["so", "mo", "di", "mi", "do", "fr", "sa"];
  const todayKey = keys[weekdayOf(todayZurich())];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="no-print text-sm text-fg-dim">
        <Link href="/konto" className="hover:text-fg">Kundenbereich</Link> <span className="mx-1">/</span> Trainingsplan
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Coach Zajshoo</p>
          <h1 className="heading mt-3 text-[clamp(2.6rem,6.5vw,4.4rem)]">Dein Trainingsplan</h1>
        </div>
        {pdf ? (
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- Datei-Download, keine Seite
          <a href="/api/download/trainingsplan" className="no-print btn btn-ghost"><Download size={18} /> Original-PDF</a>
        ) : null}
      </div>
      <p className="mt-4 max-w-2xl text-fg-muted">
        Hak die Übungen ab, während du trainierst. Der Fortschritt bleibt auf diesem Gerät gespeichert. Die 30 Minuten Cardio sind an
        jedem Trainingstag optional, Bauchtraining gestaltest du nach Wahl.
      </p>
      <div className="mt-8">
        <PlanView plan={plan} cardioNote={cardioNote} todayKey={todayKey} />
      </div>
    </div>
  );
}
