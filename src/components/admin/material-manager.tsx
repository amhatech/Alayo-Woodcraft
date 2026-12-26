"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type Material = { id: string; name: string; category: string | null; unit: string; current_price: number; description: string | null };
const empty = { name: "", category: "", unit: "Pieces", current_price: 0, description: "" };

export function MaterialManager() {
  const [items, setItems] = useState<Material[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try { const supabase = createSupabaseBrowser(); const { data, error } = await supabase.from("materials").select("*").order("name"); if (error) throw error; setItems(data ?? []); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load materials."); }
  }
  useEffect(() => { void Promise.resolve().then(load); }, []);
  const filtered = useMemo(() => items.filter((item) => `${item.name} ${item.category ?? ""}`.toLowerCase().includes(search.toLowerCase())), [items, search]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      const supabase = createSupabaseBrowser();
      const payload = { ...form, category: form.category || null, description: form.description || null, current_price: Math.max(0, Number(form.current_price)) };
      if (editing) { const { error } = await supabase.from("materials").update(payload).eq("id", editing); if (error) throw error; }
      else { const { error } = await supabase.from("materials").insert(payload); if (error) throw error; }
      setForm(empty); setEditing(null); setMessage("Material saved."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save the material."); }
  }
  async function remove(item: Material) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try { const supabase = createSupabaseBrowser(); const { error } = await supabase.from("materials").delete().eq("id", item.id); if (error) throw error; setMessage("Material deleted."); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete the material."); }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Materials &amp; Prices</h1>
      <form onSubmit={submit} className="mt-7 grid gap-5 bg-white p-6 sm:grid-cols-2">
        <label><span className="field-label">Material name</span><input className="field" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label><span className="field-label">Category</span><input className="field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /></label>
        <label><span className="field-label">Unit</span><select className="field" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })}>{["Pieces","Lengths","Bundles","Sheets","Bags","Packs","Metres","Square metres","Units"].map((unit) => <option key={unit}>{unit}</option>)}</select></label>
        <label><span className="field-label">Current price</span><input className="field" type="number" min="0" step="0.01" required value={form.current_price} onChange={(event) => setForm({ ...form, current_price: Number(event.target.value) })} /></label>
        <label className="sm:col-span-2"><span className="field-label">Description</span><textarea className="field" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        {message && <p className="sm:col-span-2 border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
        <div className="flex gap-3 sm:col-span-2"><button className="button button-primary" type="submit">{editing ? "Save changes" : "Add material"}</button>{editing && <button type="button" className="button" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}</div>
      </form>
      <div className="mt-8"><input className="field max-w-md" placeholder="Search materials" value={search} onChange={(event) => setSearch(event.target.value)} /><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[650px] border-collapse bg-white text-sm"><thead className="bg-[#173F32] text-white"><tr><th className="p-3 text-left">Material</th><th className="p-3 text-left">Unit</th><th className="p-3 text-right">Price</th><th className="p-3">Actions</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id} className="border-b"><td className="p-3"><b>{item.name}</b><p className="text-xs text-[#242824]/60">{item.category ?? "Uncategorised"}</p></td><td className="p-3">{item.unit}</td><td className="p-3 text-right font-bold">₦{Number(item.current_price).toLocaleString("en-NG")}</td><td className="p-3"><div className="flex justify-center gap-2"><button type="button" className="icon-button" onClick={() => { setEditing(item.id); setForm({ name: item.name, category: item.category ?? "", unit: item.unit, current_price: Number(item.current_price), description: item.description ?? "" }); }}>Edit</button><button type="button" className="icon-button text-red-700" onClick={() => remove(item)}>Delete</button></div></td></tr>)}</tbody></table></div></div>
    </div>
  );
}
