"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type Quotation = { id: string; quotation_number: string; customer_name: string; project_name: string | null; grand_total: number; status: string; issue_date: string };

export default function AdminQuotations() {
  const [items, setItems] = useState<Quotation[]>([]);
  const [message, setMessage] = useState("");
  async function load() { try { const supabase = createSupabaseBrowser(); const { data, error } = await supabase.from("quotations").select("id,quotation_number,customer_name,project_name,grand_total,status,issue_date").order("created_at", { ascending: false }); if (error) throw error; setItems(data ?? []); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load quotations."); } }
  useEffect(() => { void Promise.resolve().then(load); }, []);
  async function remove(item: Quotation) {
    if (!window.confirm(`Delete quotation ${item.quotation_number}?`)) return;
    try { const sup = createSupabaseBrowser(); const { error } = await sup.from("quotations").delete().eq("id", item.id); if (error) throw error; setMessage("Quotation deleted."); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete quotation."); }
  }
  return (
    <div>
      <div className="flex items-center justify-between gap-4"><h1 className="font-serif text-3xl font-bold text-[#173F32]">Quotations</h1><Link className="button button-primary" href="/admin/quotations/new">New quotation</Link></div>
      {message && <p className="mt-5 border-l-2 border-[#795238] bg-white px-4 py-3 text-sm">{message}</p>}
      <div className="mt-7 overflow-x-auto"><table className="w-full min-w-[800px] border-collapse bg-white text-sm"><thead className="bg-[#173F32] text-white"><tr><th className="p-3 text-left">Number</th><th className="p-3 text-left">Customer</th><th className="p-3 text-left">Project</th><th className="p-3 text-right">Grand total</th><th className="p-3 text-left">Status</th><th className="p-3">Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item.id} className="border-b"><td className="p-3 font-bold">{item.quotation_number}</td><td className="p-3">{item.customer_name}</td><td className="p-3">{item.project_name ?? "—"}</td><td className="p-3 text-right font-bold">₦{Number(item.grand_total).toLocaleString("en-NG")}</td><td className="p-3">{item.status}</td><td className="p-3"><div className="flex justify-center gap-2"><Link className="icon-button" href={`/admin/quotations/new?id=${item.id}`}>Edit</Link><Link className="icon-button" href={`/admin/quotations/new?duplicate=${item.id}`}>Duplicate</Link><button type="button" className="icon-button text-red-700" onClick={() => remove(item)}>Delete</button></div></td></tr>)}</tbody></table></div>
    </div>
  );
}
