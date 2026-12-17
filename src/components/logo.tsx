import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Alayo Woodcraft home">
      <svg width="46" height="46" viewBox="0 0 46 46" role="img" aria-label="Alayo Woodcraft logo" className="shrink-0">
        <rect width="46" height="46" rx="4" fill={light ? "#FFFFFF" : "#173F32"} />
        <path d="M8 31.5 23 10l15 21.5M13.5 31.5 23 18l9.5 13.5M23 18v17M8 35h30" fill="none" stroke={light ? "#173F32" : "#C5A45A"} strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter"/>
      </svg>
      <span className="leading-none">
        <span className={`block font-serif text-[24px] font-bold tracking-[0.06em] ${light ? "text-white" : "text-[#173F32]"}`}>ALAYO</span>
        <span className={`block text-[9px] font-bold tracking-[0.38em] ${light ? "text-[#E8DCC8]" : "text-[#795238]"}`}>WOODCRAFT</span>
      </span>
    </Link>
  );
}
