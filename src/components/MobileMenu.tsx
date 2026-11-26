"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Menü schliessen" : "Menü öffnen"}
        className="grid size-11 place-items-center text-chalk"
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>
      {open && (
        <nav id="mobile-nav" className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col bg-ink px-5 pt-6 pb-10">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href} className="border-b border-line">
                <Link href={item.href} onClick={() => setOpen(false)} className="display block py-4 text-4xl text-chalk hover:text-flare">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/coaching" onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">
            Coaching buchen
          </Link>
        </nav>
      )}
    </div>
  );
}
