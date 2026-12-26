import type { Metadata } from "next";
import Link from "next/link";
import { getPublicServices } from "@/lib/site-data";
import { Reveal } from "@/components/reveal";

export const instant = false;

export const metadata: Metadata = { title: "Our Services", description: "Structural carpentry, general woodwork, custom furniture and finishing services." };

const categories = [
  ["Structural Carpentry", ["Roof construction", "Roof installation", "Timber roof frameworks", "Wooden structural frameworks", "Pergolas and outdoor wooden structures"]],
  ["General Woodwork", ["Doors and windows", "Wooden ceilings", "Wooden partitions", "Staircases and railings", "Fencing and gates", "Repairs and renovations"]],
  ["Custom Furniture", ["Wardrobes and closets", "Kitchen cabinets", "Bedroom furniture", "Office furniture", "Custom furniture production"]],
  ["Installation & Finishing", ["Woodwork installation", "Furniture installation", "Wooden fittings", "Finishing and restoration"]],
] as const;

export default async function ServicesPage() {
  const published = await getPublicServices();
  const displayCategories = published.length
    ? published.map((service) => [service.category, [service.title, service.description].filter(Boolean), service.photograph_url] as const)
    : categories.map(([category, items]) => [category, items, null] as const);
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <Reveal><p className="section-label">Our capabilities</p><h1 className="section-title mt-4">Woodwork services</h1></Reveal>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {displayCategories.map(([category, items, photograph], index) => (
          <Reveal key={category} delay={index * 0.06}>
          <article className="premium-card h-full border border-[#173F32]/10 bg-white p-7">
            {photograph && <div className="mb-6 overflow-hidden"><img src={photograph} alt="" loading="lazy" decoding="async" className="premium-image h-44 w-full object-cover" /></div>}
            <h2 className="font-serif text-2xl font-bold text-[#173F32]">{category}</h2>
            <ul className="mt-5 space-y-3">
              {items.map((item) => <li key={item} className="border-b border-[#173F32]/8 pb-3 text-sm text-[#242824]/72">{item}</li>)}
            </ul>
            <Link href="/quotation" className="mt-6 inline-flex text-sm font-black text-[#795238]">Enquire about this service →</Link>
          </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
