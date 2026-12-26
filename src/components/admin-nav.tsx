"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";

const links = [
  ["Dashboard", "/admin"],
  ["Projects", "/admin/projects"],
  ["Services", "/admin/services"],
  ["Quotations", "/admin/quotations"],
  ["Materials & Prices", "/admin/materials"],
  ["Customers", "/admin/customers"],
  ["Enquiries", "/admin/enquiries"],
  ["Invoices", "/admin/invoices"],
  ["Settings", "/admin/settings"],
];

export function AdminNav() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="icon-button lg:hidden" aria-label="Open admin navigation"><Menu size={22} /></button>
      <AnimatePresence>
      {open && <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true">
        <button type="button" aria-label="Close admin navigation" className="absolute inset-0 bg-[#173F32]/35" onClick={() => setOpen(false)} />
        <motion.aside initial={reduceMotion ? false : { x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22,1,0.36,1] }} className="absolute inset-y-0 left-0 w-[280px] bg-white p-5 shadow-xl">
          <div className="flex items-center justify-between"><Logo /><button type="button" className="icon-button" onClick={() => setOpen(false)} aria-label="Close"><X size={20} /></button></div>
          <nav className="mt-8 flex flex-col">{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-[#173F32]/8 px-3 py-3 text-sm font-semibold">{label}</Link>)}</nav>
          <form action="/api/auth/logout" method="post" className="mt-5"><button type="submit" className="button button-brown w-full">Sign out</button></form>
        </motion.aside>
      </motion.div>}
      </AnimatePresence>
    </>
  );
}
