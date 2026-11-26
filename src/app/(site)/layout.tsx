import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-chalk focus:px-3 focus:py-2 focus:text-ink">
        Zum Inhalt
      </a>
      <Header />
      <main id="inhalt" className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
