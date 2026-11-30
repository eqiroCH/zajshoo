import { SiteShell } from "@/components/SiteShell";

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell variant="hub">{children}</SiteShell>;
}
