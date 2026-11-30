import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.coachBrand} – Trainingsplan, Ernährungsplan & Live-Coaching`, template: `%s – ${site.coachBrand}` },
  description: site.description,
  openGraph: { title: `${site.coachBrand} – Training & Coaching`, description: site.description, siteName: site.coachBrand },
};

export default function CoachLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell variant="coach">{children}</SiteShell>;
}
