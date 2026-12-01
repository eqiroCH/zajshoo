import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import { getSiteCtx } from "@/lib/site-server";
import { SiteProvider } from "@/components/SiteProvider";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.brand} – Training & Coaching`,
    template: `%s – ${site.brand}`,
  },
  description: site.hubDescription,
  openGraph: {
    type: "website",
    locale: "de_CH",
    siteName: site.brand,
    title: `${site.brand} – Training & Coaching`,
    description: site.hubDescription,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f2efe9",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const ctx = await getSiteCtx();
  return (
    <html lang="de-CH">
      <body className="flex min-h-dvh flex-col">
        <SiteProvider value={ctx}>{children}</SiteProvider>
      </body>
    </html>
  );
}
