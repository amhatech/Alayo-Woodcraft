import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import Link from "next/link";
import { getPublicProjects } from "@/lib/site-data";
import { Reveal } from "@/components/reveal";

export const instant = false;

export const metadata: Metadata = { title: "Our Projects", description: "View completed carpentry and structural woodwork projects from Alayo Woodcraft." };

export default async function ProjectsPage() {
  const projects = await getPublicProjects();
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <Reveal><p className="section-label">Project portfolio</p><h1 className="section-title mt-4">Selected work</h1></Reveal>
      {projects.length === 0 ? (
        <div className="mt-10"><EmptyState title="No projects published yet" message="Genuine completed projects will appear here once the business owner uploads and publishes work from the administration dashboard." /></div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => {
            const images = (project.project_images as { image_url: string; alt_text: string | null; sort_order: number }[]).sort((a, b) => a.sort_order - b.sort_order);
            return (
            <Reveal key={project.id} delay={index * 0.06}>
              <Link href={`/projects/${project.slug}`} className="premium-card group block overflow-hidden border border-[#173F32]/10 bg-white">
                {images[0] ? <div className="overflow-hidden"><img src={images[0].image_url} alt={images[0].alt_text ?? project.title} loading="lazy" decoding="async" className="premium-image h-64 w-full object-cover" /></div> : <div className="h-64 bg-[#173F32]/8" />}
                <div className="p-6"><p className="section-label">{project.category}</p><h2 className="mt-3 font-serif text-2xl font-bold text-[#173F32]">{project.title}</h2>{project.location && <p className="mt-2 text-sm text-[#242824]/60">{project.location}</p>}</div>
              </Link>
            </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
