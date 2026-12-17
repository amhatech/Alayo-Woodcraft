import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Our Services", description: "Structural carpentry, general woodwork, custom furniture and finishing services." };

const categories = [
  ["Structural Carpentry", ["Roof construction", "Roof installation", "Timber roof frameworks", "Wooden structural frameworks", "Pergolas and outdoor wooden structures"]],
  ["General Woodwork", ["Doors and windows", "Wooden ceilings", "Wooden partitions", "Staircases and railings", "Fencing and gates", "Repairs and renovations"]],
  ["Custom Furniture", ["Wardrobes and closets", "Kitchen cabinets", "Bedroom furniture", "Office furniture", "Custom furniture production"]],
  ["Installation & Finishing", ["Woodwork installation", "Furniture installation", "Wooden fittings", "Finishing and restoration"]],
] as const;

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <p className="section-label">Our capabilities</p>
      <h1 className="section-title mt-4">Woodwork services</h1>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {categories.map(([category, items]) => (
          <article key={category} className="border border-[#173F32]/10 bg-white p-7">
            <h2 className="font-serif text-2xl font-bold text-[#173F32]">{category}</h2>
            <ul className="mt-5 space-y-3">
              {items.map((item) => <li key={item} className="border-b border-[#173F32]/8 pb-3 text-sm text-[#242824]/72">{item}</li>)}
            </ul>
            <Link href="/quotation" className="mt-6 inline-flex text-sm font-black text-[#795238]">Enquire about this service →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
