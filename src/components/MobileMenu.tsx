"use client";

import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const DOTS = ["bg-volt", "bg-lilac", "bg-blush", "bg-sand"];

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
        className={`btn btn-sm btn-icon ${open ? "btn-primary" : "btn-ghost"}`}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {/* Portal: der Header hat backdrop-blur und wäre sonst der Bezugsrahmen für «fixed».
          z-40 liegt unter dem Header (z-50), damit der Schliessen-Knopf sichtbar bleibt. */}
      {open &&
        createPortal(
          <nav id="mobile-nav" className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-bg px-4 pt-24 pb-10 md:hidden">
            <ul className="flex flex-col gap-3">
              {items.map((item, i) => (
                <li key={item.href + item.label}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="card pop group flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <span className="flex items-center gap-3">
                      <span aria-hidden className={`size-3 rounded-full ${DOTS[i % DOTS.length]}`} />
                      <span className="heading text-2xl">{item.label}</span>
                    </span>
                    <ArrowRight size={20} className="text-fg-dim" />
                  </Link>
                </li>
              ))}
            </ul>
            {cta ? (
              <Link href={cta.href} onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">
                {cta.label} <ArrowRight size={18} />
              </Link>
            ) : null}
          </nav>,
          document.body,
        )}
    </div>
  );
}
