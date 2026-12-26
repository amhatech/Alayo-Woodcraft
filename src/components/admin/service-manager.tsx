"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type Service = { id: string; title: string; description: string | null; category: string; photograph_url: string | null; active: boolean; sort_order: number };
const empty = { title: "", description: "", category: "Structural Carpentry", active: false, sort_order: 0 };

export function ServiceManager() {
  const [items, setItems] = useState<Service[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const supabase = createSupabaseBrowser();
      const { data, error } = await supabase.from("services").select("*").order("sort_order");
      if (error) throw error;
      setItems(data ?? []);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load services."); }
  }
  useEffect(() => { void Promise.resolve().then(load); }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    try {
      const supabase = createSupabaseBrowser();
      let photographUrl = editing ? items.find((item) => item.id === editing)?.photograph_url ?? null : null;
      if (file) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) throw new Error("Only JPG, PNG or WebP images up to 10 MB are accepted.");
        const path = `${Date.now()}-${file.name.replace(/[^a-z0-9_.-]/gi, "-")}`;
        const { error } = await supabase.storage.from("alayo-services").upload(path, file, { upsert: false });
        if (error) throw error;
        photographUrl = supabase.storage.from("alayo-services").getPublicUrl(path).data.publicUrl;
      }
      const payload = { ...form, description: form.description || null, photograph_url: photographUrl };
      if (editing) {
        const { error } = await supabase.from("services").update(payload).eq("id", editing);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("services").insert(payload);
        if (error) throw error;
      }
      setForm(empty); setFile(null); setEditing(null); setMessage("Service saved."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save the service."); }
  }

  async function remove(item: Service) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.from("services").delete().eq("id", item.id);
      if (error) throw error;
      setMessage("Service deleted."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete the service."); }
  }

  async function toggle(item: Service) {
    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.from("services").update({ active: !item.active }).eq("id", item.id);
      if (error) throw error;
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update the service."); }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Services</h1>
      <form onSubmit={submit} className="mt-7 grid gap-5 bg-white p-6 sm:grid-cols-2">
        <label><span className="field-label">Service title</span><input className="field" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
        <label><span className="field-label">Category</span><select className="field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Structural Carpentry</option><option>General Woodwork</option><option>Custom Furniture</option><option>Installation &amp; Finishing</option></select></label>
        <label className="sm:col-span-2"><span className="field-label">Description</span><textarea className="field min-h-28" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label><span className="field-label">Sort order</span><input className="field" type="number" value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) })} /></label>
        <label><span className="field-label">Photograph</span><input className="field" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
        <label className="flex items-center gap-3 sm:col-span-2"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Published</label>
        {message && <p className="sm:col-span-2 border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
        <div className="flex gap-3 sm:col-span-2"><button className="button button-primary" type="submit">{editing ? "Save changes" : "Add service"}</button>{editing && <button type="button" className="button" onClick={() => { setEditing(null); setForm(empty); setFile(null); }}>Cancel</button>}</div>
      </form>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map((item) => <article key={item.id} className="border border-[#173F32]/10 bg-white p-5">{item.photograph_url && <img src={item.photograph_url} alt="" className="mb-5 h-40 w-full object-cover" />}<p className="text-xs font-bold uppercase text-[#795238]">{item.category}</p><h2 className="mt-2 font-serif text-xl font-bold text-[#173F32]">{item.title}</h2><p className="mt-2 text-sm text-[#242824]/65">{item.description}</p><div className="mt-5 flex gap-2"><button type="button" className="icon-button" onClick={() => { setEditing(item.id); setForm({ title: item.title, description: item.description ?? "", category: item.category, active: item.active, sort_order: item.sort_order }); }}>Edit</button><button type="button" className="icon-button" onClick={() => toggle(item)}>{item.active ? "Unpublish" : "Publish"}</button><button type="button" className="icon-button text-red-700" onClick={() => remove(item)}>Delete</button></div></article>)}
      </div>
    </div>
  );
}
