import { SiteShell } from "@/components/SiteShell";

export default function SharedLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell variant="coach">{children}</SiteShell>;
}
