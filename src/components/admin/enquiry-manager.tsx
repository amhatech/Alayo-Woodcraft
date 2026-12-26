"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type Enquiry = { id: string; customer_name: string; phone: string; email: string | null; project_type: string | null; project_location: string | null; budget_range: string | null; preferred_contact: string | null; message: string; status: string; created_at: string };

export function EnquiryManager() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [message, setMessage] = useState("");
  async function load() { try { const supabase = createSupabaseBrowser(); const { data, error } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false }); if (error) throw error; setItems(data ?? []); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load enquiries."); } }
  useEffect(() => { void Promise.resolve().then(load); }, []);

  async function updateStatus(item: Enquiry, status: string) {
    try { const supabase = createSupabaseBrowser(); const { error } = await supabase.from("enquiries").update({ status }).eq("id", item.id); if (error) throw error; await load(); setSelected((current) => current?.id === item.id ? { ...current, status } : current); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update enquiry."); }
  }
  async function remove(item: Enquiry) {
    if (!window.confirm("Delete this spam enquiry?")) return;
    try { const supabase = createSupabaseBrowser(); const { error } = await supabase.from("enquiries").delete().eq("id", item.id); if (error) throw error; setSelected(null); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete enquiry."); }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Enquiries</h1>
      {message && <p className="mt-5 border-l-2 border-[#795238] bg-white px-4 py-3 text-sm">{message}</p>}
      <div className="mt-7 overflow-x-auto"><table className="w-full min-w-[760px] border-collapse bg-white text-sm"><thead className="bg-[#173F32] text-white"><tr><th className="p-3 text-left">Customer</th><th className="p-3 text-left">Project</th><th className="p-3 text-left">Status</th><th className="p-3 text-left">Date</th><th className="p-3">Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item.id} className="border-b"><td className="p-3"><b>{item.customer_name}</b><p className="text-xs text-[#242824]/60">{item.phone}</p></td><td className="p-3">{item.project_type ?? "General"}<p className="text-xs text-[#242824]/60">{item.project_location}</p></td><td className="p-3">{item.status}</td><td className="p-3">{new Date(item.created_at).toLocaleDateString("en-NG")}</td><td className="p-3"><button type="button" className="icon-button" onClick={() => setSelected(item)}>View</button></td></tr>)}</tbody></table></div>
      {selected && <div className="fixed inset-0 z-[80] flex justify-end bg-[#173F32]/30"><div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase text-[#795238]">Enquiry</p><h2 className="mt-2 font-serif text-2xl font-bold text-[#173F32]">{selected.customer_name}</h2></div><button type="button" className="icon-button" onClick={() => setSelected(null)}>Close</button></div><dl className="mt-7 space-y-4 text-sm"><div><dt className="field-label">Phone</dt><dd>{selected.phone}</dd></div><div><dt className="field-label">Email</dt><dd>{selected.email ?? "Not provided"}</dd></div><div><dt className="field-label">Project type</dt><dd>{selected.project_type ?? "Not specified"}</dd></div><div><dt className="field-label">Location</dt><dd>{selected.project_location ?? "Not specified"}</dd></div><div><dt className="field-label">Budget</dt><dd>{selected.budget_range ?? "Not specified"}</dd></div><div><dt className="field-label">Description</dt><dd className="leading-7">{selected.message}</dd></div></dl><label className="mt-7 block"><span className="field-label">Status</span><select className="field" value={selected.status} onChange={(event) => updateStatus(selected, event.target.value)}>{["New","In Progress","Quoted","Closed"].map((status) => <option key={status}>{status}</option>)}</select></label><div className="mt-7 flex flex-wrap gap-3"><a className="button button-primary" href={`https://wa.me/2348141734044?text=${encodeURIComponent(`Hello ${selected.customer_name}, regarding your enquiry: ${selected.project_type ?? "your project"}`)}`} target="_blank" rel="noreferrer">Contact on WhatsApp</a><button type="button" className="button text-red-700" onClick={() => remove(selected)}>Delete spam</button></div></div></div>}
    </div>
  );
}
