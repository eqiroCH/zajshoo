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

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dein Trainingsplan", robots: { index: false } };

export default async function PlanPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/konto?weiter=/konto/plan");
  if (!(await hasPaid(user.email, "trainingsplan"))) redirect("/shop/trainingsplan");
  const pdf = await productFile("trainingsplan");
  const keys = ["so", "mo", "di", "mi", "do", "fr", "sa"];
  const todayKey = keys[weekdayOf(todayZurich())];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="no-print text-sm text-ash">
        <Link href="/konto" className="hover:text-chalk">Kundenbereich</Link> <span className="mx-1">/</span> Trainingsplan
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Coach Zajshoo</p>
          <h1 className="display mt-2 text-[clamp(3rem,8vw,5.5rem)]">Dein Trainingsplan</h1>
        </div>
        {pdf ? (
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- Datei-Download, keine Seite
          <a href="/api/download/trainingsplan" className="no-print btn btn-ghost"><Download size={18} /> Original-PDF</a>
        ) : null}
      </div>
      <p className="mt-4 max-w-2xl text-smoke">
        Hak die Übungen ab, während du trainierst. Der Fortschritt bleibt auf diesem Gerät gespeichert. Die 30 Minuten Cardio sind an
        jedem Trainingstag optional, Bauchtraining gestaltest du nach Wahl.
      </p>
      <div className="mt-8">
        <PlanView plan={plan} cardioNote={cardioNote} todayKey={todayKey} />
      </div>
    </div>
  );
}
