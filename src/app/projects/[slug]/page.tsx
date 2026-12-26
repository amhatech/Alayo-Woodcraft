import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { Reveal } from "@/components/reveal";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  await params;
  return { title: "Project", description: "Completed Alayo Woodcraft project." };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) notFound();
  const supabase = await createSupabaseServer();
  const { data: project, error } = await supabase
    .from("projects")
    .select("*,project_images(id,image_url,alt_text,sort_order)")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) {
    console.error("Could not load public project:", error.message);
    throw new Error("This project is temporarily unavailable.");
  }
  if (!project) notFound();
  const images = (project.project_images as { id: string; image_url: string; alt_text: string | null; sort_order: number }[]).sort((a, b) => a.sort_order - b.sort_order);
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <Reveal><p className="section-label">{project.category}</p><h1 className="section-title mt-4">{project.title}</h1>{project.location && <p className="mt-4 text-sm text-[#795238]">{project.location}</p>}{project.description && <p className="mt-7 max-w-3xl leading-8 text-[#242824]/70">{project.description}</p>}</Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {images.map((image, index) => <Reveal key={image.id} delay={index * 0.06}><div className="overflow-hidden"><img src={image.image_url} alt={image.alt_text ?? project.title} loading="lazy" decoding="async" className="premium-image h-[420px] w-full object-cover" /></div></Reveal>)}
      </div>
    </div>
  );
}
