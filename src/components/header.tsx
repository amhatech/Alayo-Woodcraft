"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";

const links = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Our Services", "/services"],
  ["Our Projects", "/projects"],
  ["Contact", "/contact"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-[#F8F6F0]/95 backdrop-blur">
      <div className="mx-auto flex h-[78px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className={`nav-link ${pathname === href ? "nav-link-active" : ""}`}>{label}</Link>
          ))}
          <Link href="/quotation" className="button button-primary">Request a quotation</Link>
        </nav>
        <button type="button" className="icon-button lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
      <AnimatePresence>
      {open && (
        <motion.nav
          initial={reduceMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
          transition={{ duration: 0.22 }}
          className="overflow-hidden border-t border-black/5 bg-[#F8F6F0] px-5 py-5 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="block px-3 py-3 text-sm font-semibold" onClick={() => setOpen(false)}>{label}</Link>
            ))}
            <Link href="/quotation" className="button button-primary mt-3" onClick={() => setOpen(false)}>Request a quotation</Link>
          </div>
        </motion.nav>
      )}
      </AnimatePresence>
    </header>
  );
}
