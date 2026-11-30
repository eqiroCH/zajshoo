import { Header } from "./Header";
import { Footer } from "./Footer";

export function SiteShell({ variant, children }: { variant: "coach" | "hub"; children: React.ReactNode }) {
  return (
    <>
      <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg">
        Zum Inhalt
      </a>
      <Header variant={variant} />
      <main id="inhalt" className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
