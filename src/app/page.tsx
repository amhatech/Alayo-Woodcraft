import Link from "next/link";
import { ArrowRight, Building2, Hammer, Home as HomeIcon, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { getPublicProjects, getPublicServices } from "@/lib/site-data";
import { Reveal } from "@/components/reveal";

export const instant = false;

const fallbackServices = [
  ["Structural Carpentry", "Roof construction, timber frameworks and wooden structural systems.", Building2],
  ["General Woodwork", "Doors, windows, ceilings, staircases, fencing and renovations.", Hammer],
  ["Custom Furniture", "Wardrobes, kitchen cabinets, bedroom and office furniture.", HomeIcon],
  ["Installation & Finishing", "Professional fitting, wooden finishes and restoration.", ShieldCheck],
] as const;

export default async function Home() {
  const projects = await getPublicProjects(true);
  const publishedServices = await getPublicServices();
  return (
    <>
      <section className="hero-grid relative min-h-[620px] overflow-hidden text-white">
        <div className="hero-lines absolute right-0 top-0 h-full w-[46%] border-l border-white/10 opacity-40" aria-hidden="true">
          <svg viewBox="0 0 500 620" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <path d="M-20 620 500 80M70 620 500 190M180 620 500 300M290 620 500 410" stroke="white" strokeWidth="1"/>
          </svg>
        </div>
        <div className="relative mx-auto flex min-h-[620px] max-w-[1240px] items-center px-5 lg:px-8">
          <Reveal className="max-w-[720px] py-20" delay={0.08}>
            <p className="mb-6 text-xs font-black uppercase tracking-[0.28em] text-[#C5A45A]">Professional Carpentry &amp; Structural Woodwork</p>
            <h1 className="font-serif text-[46px] font-bold leading-[1.02] sm:text-[64px] lg:text-[76px]">Crafting Strong Structures.<br/><span className="text-[#E5D7BA]">Building Beautiful Spaces.</span></h1>
            <p className="mt-7 max-w-[620px] text-[17px] leading-8 text-white/82">From professional roof construction and structural woodwork to custom furniture and interior finishing, ALAYO WOODCRAFT delivers quality craftsmanship built to last.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/projects" className="button button-outline">Explore Our Projects <ArrowRight size={17}/></Link>
              <Link href="/quotation" className="button button-primary !bg-[#C5A45A] !text-[#173F32]">Request a Quotation</Link>
            </div>
            </Reveal>
          </div>
      </section>

      <section className="mx-auto grid max-w-[1240px] gap-10 px-5 py-20 md:grid-cols-[.85fr_1.15fr] lg:px-8">
        <Reveal><p className="section-label">Built for lasting value</p><h2 className="section-title mt-4">Woodwork that gives structure and shape to ambitious spaces.</h2></Reveal>
        <div className="border-l border-[#795238]/30 pl-7 md:pl-10">
          <p className="text-lg leading-8 text-[#242824]/75">ALAYO WOODCRAFT provides professional carpentry and structural woodwork, with custom furniture production and finishing as complementary services.</p>
          <Link href="/about" className="mt-6 inline-flex items-center gap-2 text-sm font-black text-[#173F32]">Discover our approach <ArrowRight size={16}/></Link>
        </div>
      </section>

      <section className="bg-white px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-[1240px]">
          <div className="flex items-end justify-between gap-6"><div><p className="section-label">Our work</p><h2 className="section-title mt-4">Featured projects</h2></div><Link href="/projects" className="hidden items-center gap-2 text-sm font-black text-[#173F32] sm:flex">View portfolio <ArrowRight size={16}/></Link></div>
          <div className="mt-10">
            {projects.length === 0 ? (
              <EmptyState title="Projects will appear here" message="Completed work will be published here as genuine project photographs are added to the portfolio." />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project, index) => {
                  const images = (project.project_images as { image_url: string; alt_text: string | null; sort_order: number }[]).sort((a, b) => a.sort_order - b.sort_order);
                  return (
                    <Reveal key={project.id} delay={index * 0.06}>
                      <Link href={`/projects/${project.slug}`} className="premium-card group block overflow-hidden border border-[#173F32]/10 bg-white">
                        {images[0] && <div className="overflow-hidden"><img src={images[0].image_url} alt={images[0].alt_text ?? project.title} loading="lazy" decoding="async" className="premium-image h-64 w-full object-cover" /></div>}
                        <div className="p-5"><p className="section-label">{project.category}</p><h3 className="mt-2 font-serif text-xl font-bold text-[#173F32]">{project.title}</h3></div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-20 lg:px-8">
        <Reveal>
        <p className="section-label">Capabilities</p><h2 className="section-title mt-4">Our services</h2>
        </Reveal>
        <div className="mt-10 grid gap-px overflow-hidden border border-[#173F32]/10 bg-[#173F32]/10 sm:grid-cols-2 lg:grid-cols-4">
          {(publishedServices.length ? publishedServices.map((service) => [service.title, service.description ?? "", Building2] as const) : fallbackServices).map(([title, text, Icon], index) => (
            <Reveal key={title} delay={index * 0.06}>
            <article className="premium-card h-full bg-[#F8F6F0] p-7">
              <Icon size={28} strokeWidth={1.5} className="text-[#795238]"/>
              <h3 className="mt-8 font-serif text-xl font-bold text-[#173F32]">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#242824]/65">{text}</p>
            </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-[#795238] text-white">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-16 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
          <div><p className="text-xs font-black uppercase tracking-[.22em] text-[#E8D6B5]">Start a project</p><h2 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">Planning a construction or woodwork project?</h2></div>
          <Link href="/quotation" className="button button-outline whitespace-nowrap">Request a quotation <ArrowRight size={16}/></Link>
        </div>
      </section>
    </>
  );
}
