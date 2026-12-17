import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="bg-[#173F32] text-white">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">Quality Woodwork. Stronger Structures. Lasting Impressions.</p>
        </div>
        <div>
          <h2 className="footer-heading">Company</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-white/75">
            <a href="/about">About Us</a><a href="/services">Our Services</a><a href="/projects">Our Projects</a><a href="/contact">Contact</a>
          </div>
        </div>
        <div>
          <h2 className="footer-heading">Contact</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-white/75">
            <a href="tel:+2348141734044">081 4173 4044</a>
            <a href="https://wa.me/2348141734044" target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/55">© 2026 Alayo Woodcraft. All rights reserved.</div>
    </footer>
  );
}
