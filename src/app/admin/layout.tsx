import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo href="/admin" area="Admin" />
          <Link href="/" className="text-sm text-fg-muted hover:text-fg">Zur Website</Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </>
  );
}
