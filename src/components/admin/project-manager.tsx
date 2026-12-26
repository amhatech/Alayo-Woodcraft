"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type ProjectImage = { id: string; image_url: string; alt_text: string | null; sort_order: number };
type Project = { id: string; title: string; slug: string; category: string; description: string | null; location: string | null; completed_at: string | null; published: boolean; featured: boolean; project_images: ProjectImage[] };

const empty = { title: "", slug: "", category: "Structural Carpentry", description: "", location: "", completed_at: "", published: false, featured: false };

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function ProjectManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const supabase = createSupabaseBrowser();
      const { data, error } = await supabase
        .from("projects")
        .select("*,project_images(id,image_url,alt_text,sort_order)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setProjects((data as Project[]).map((project) => ({ ...project, project_images: [...(project.project_images ?? [])].sort((a, b) => a.sort_order - b.sort_order) })));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load projects.");
    }
  }

  useEffect(() => { void Promise.resolve().then(load); }, []);

  function chooseFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const valid = selected.filter((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 10 * 1024 * 1024);
    if (valid.length !== selected.length) setMessage("Only JPG, PNG or WebP images up to 10 MB are accepted.");
    setFiles(valid);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowser();
      const payload = { ...form, slug: form.slug || slugify(form.title), description: form.description || null, location: form.location || null, completed_at: form.completed_at || null };
      let projectId = editing;
      if (editing) {
        const { error } = await supabase.from("projects").update(payload).eq("id", editing);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("projects").insert(payload).select("id").single();
        if (error) throw error;
        projectId = data.id;
      }
      if (projectId && files.length) {
        const existing = projects.find((project) => project.id === projectId)?.project_images.length ?? 0;
        for (let index = 0; index < files.length; index++) {
          const file = files[index];
          const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
          const path = `${projectId}/${Date.now()}-${index}.${extension}`;
          const { error: uploadError } = await supabase.storage.from("alayo-projects").upload(path, file, { cacheControl: "3600", upsert: false });
          if (uploadError) throw uploadError;
          const { data: publicUrl } = supabase.storage.from("alayo-projects").getPublicUrl(path);
          const { error: imageError } = await supabase.from("project_images").insert({
            project_id: projectId,
            image_url: publicUrl.publicUrl,
            alt_text: form.title,
            sort_order: existing + index,
          });
          if (imageError) throw imageError;
        }
      }
      setForm(empty);
      setFiles([]);
      setEditing(null);
      setMessage("Project saved.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save the project.");
    } finally {
      setLoading(false);
    }
  }

  async function remove(project: Project) {
    if (!window.confirm(`Delete "${project.title}" and all of its photographs?`)) return;
    let projectDeleted = false;
    try {
      const supabase = createSupabaseBrowser();
      const { error: deleteError } = await supabase.from("projects").delete().eq("id", project.id);
      if (deleteError) throw deleteError;
      projectDeleted = true;
      for (const image of project.project_images) {
        const marker = "/alayo-projects/";
        const path = image.image_url.includes(marker) ? image.image_url.split(marker)[1] : null;
        if (path) {
          const { error: storageError } = await supabase.storage.from("alayo-projects").remove([path]);
          if (storageError) throw storageError;
        }
      }
      setMessage("Project deleted.");
      await load();
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown error.";
      setMessage(projectDeleted ? `Project was deleted, but image cleanup failed: ${detail}` : `Could not delete the project: ${detail}`);
    }
  }

  async function toggle(project: Project, field: "published" | "featured") {
    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.from("projects").update({ [field]: !project[field] }).eq("id", project.id);
      if (error) throw error;
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update the project.");
    }
  }

  async function moveImage(project: Project, image: ProjectImage, direction: -1 | 1) {
    const ordered = [...project.project_images].sort((a, b) => a.sort_order - b.sort_order);
    const index = ordered.findIndex((item) => item.id === image.id);
    const target = ordered[index + direction];
    if (!target) return;
    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.rpc("swap_project_image_order", { p_image_a: image.id, p_image_b: target.id });
      if (error) throw error;
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not reorder photographs.");
    }
  }

  function edit(project: Project) {
    setEditing(project.id);
    setFiles([]);
    setForm({
      title: project.title,
      slug: project.slug,
      category: project.category,
      description: project.description ?? "",
      location: project.location ?? "",
      completed_at: project.completed_at ?? "",
      published: project.published,
      featured: project.featured,
    });
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Projects</h1>
      <form onSubmit={submit} className="mt-7 grid gap-5 bg-white p-6 sm:grid-cols-2">
        <label><span className="field-label">Project title</span><input className="field" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value, slug: editing ? form.slug : slugify(event.target.value) })} /></label>
        <label><span className="field-label">URL slug</span><input className="field" required value={form.slug} onChange={(event) => setForm({ ...form, slug: slugify(event.target.value) })} /></label>
        <label><span className="field-label">Category</span><select className="field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Structural Carpentry</option><option>General Woodwork</option><option>Custom Furniture</option><option>Installation &amp; Finishing</option></select></label>
        <label><span className="field-label">Location</span><input className="field" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
        <label><span className="field-label">Completion date</span><input className="field" type="date" value={form.completed_at} onChange={(event) => setForm({ ...form, completed_at: event.target.value })} /></label>
        <label><span className="field-label">Project photographs</span><input className="field" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={chooseFiles} /></label>
        <label className="sm:col-span-2"><span className="field-label">Description</span><textarea className="field min-h-28" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label className="flex items-center gap-3"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Featured project</label>
        <label className="flex items-center gap-3"><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Published</label>
        {message && <p role="status" className="sm:col-span-2 border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
        <div className="flex gap-3 sm:col-span-2"><button className="button button-primary" type="submit" disabled={loading}>{loading ? "Saving…" : editing ? "Save changes" : "Create project"}</button>{editing && <button type="button" className="button" onClick={() => { setEditing(null); setForm(empty); setFiles([]); }}>Cancel</button>}</div>
      </form>

      <div className="mt-8 space-y-4">
        {projects.map((project) => (
          <article key={project.id} className="border border-[#173F32]/10 bg-white p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row"><div><p className="text-xs font-bold uppercase text-[#795238]">{project.category}</p><h2 className="mt-1 font-serif text-xl font-bold text-[#173F32]">{project.title}</h2><p className="mt-1 text-xs text-[#242824]/60">{project.location ?? "Location not set"} · {project.published ? "Published" : "Unpublished"} · {project.featured ? "Featured" : "Standard"}</p></div><div className="flex flex-wrap gap-2"><button type="button" className="icon-button" onClick={() => edit(project)} aria-label={`Edit ${project.title}`}>Edit</button><button type="button" className="icon-button" onClick={() => toggle(project, "published")}>{project.published ? "Unpublish" : "Publish"}</button><button type="button" className="icon-button" onClick={() => toggle(project, "featured")}>{project.featured ? "Unfeature" : "Feature"}</button><button type="button" className="icon-button text-red-700" onClick={() => remove(project)}>Delete</button></div></div>
            {project.project_images.length > 0 && <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{project.project_images.map((image, index) => <div key={image.id} className="relative"><img src={image.image_url} alt={image.alt_text ?? project.title} className="h-32 w-full object-cover" /><div className="mt-2 flex gap-2"><button type="button" disabled={index === 0} onClick={() => moveImage(project, image, -1)} className="text-xs font-bold">←</button><button type="button" disabled={index === project.project_images.length - 1} onClick={() => moveImage(project, image, 1)} className="text-xs font-bold">→</button></div></div>)}</div>}
          </article>
        ))}
      </div>
    </div>
  );
}
