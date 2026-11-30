"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function MobileMenu({ items, cta }: { items: { href: string; label: string }[]; cta?: { href: string; label: string } }) {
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
        className="grid size-11 place-items-center rounded-full text-fg hover:bg-sand"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {/* Portal: der Header hat backdrop-blur und wäre sonst der Bezugsrahmen für «fixed» */}
      {open &&
        createPortal(
        <nav id="mobile-nav" className="fixed inset-x-0 top-16 bottom-0 z-[60] flex flex-col overflow-y-auto bg-bg px-5 pt-4 pb-10 md:hidden">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href + item.label} className="border-b border-line">
                <Link href={item.href} onClick={() => setOpen(false)} className="heading block py-4 text-3xl text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {cta ? (
            <Link href={cta.href} onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">
              {cta.label}
            </Link>
          ) : null}
        </nav>,
          document.body,
        )}
    </div>
  );
}
