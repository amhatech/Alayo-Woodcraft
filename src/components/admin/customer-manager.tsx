"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type Customer = { id: string; name: string; company_name: string | null; phone: string | null; email: string | null; address: string | null; notes: string | null };
type RelatedQuotation = { id: string; quotation_number: string; status: string };
type RelatedEnquiry = { id: string; project_type: string | null; status: string };
type RelatedInvoice = { id: string; invoice_number: string; payment_status: string };
const empty = { name: "", company_name: "", phone: "", email: "", address: "", notes: "" };

export function CustomerManager() {
  const [items, setItems] = useState<Customer[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [related, setRelated] = useState<{ quotations: RelatedQuotation[]; enquiries: RelatedEnquiry[]; invoices: RelatedInvoice[] }>({ quotations: [], enquiries: [], invoices: [] });
  const [message, setMessage] = useState("");
  async function load() { try { const supabase = createSupabaseBrowser(); const { data, error } = await supabase.from("customers").select("*").order("name"); if (error) throw error; setItems(data ?? []); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load customers."); } }
  useEffect(() => { void Promise.resolve().then(load); }, []);
  const filtered = useMemo(() => items.filter((item) => `${item.name} ${item.company_name ?? ""} ${item.phone ?? ""} ${item.email ?? ""}`.toLowerCase().includes(search.toLowerCase())), [items, search]);

  async function view(item: Customer) {
    setSelected(item);
    try {
      const supabase = createSupabaseBrowser();
      const [quotations, enquiries, invoices] = await Promise.all([
        supabase.from("quotations").select("id,quotation_number,status,grand_total,issue_date").eq("customer_id", item.id).order("created_at", { ascending: false }),
        supabase.from("enquiries").select("id,project_type,status,created_at").eq("customer_id", item.id).order("created_at", { ascending: false }),
        supabase.from("invoices").select("id,invoice_number,payment_status,grand_total,issue_date").eq("customer_id", item.id).order("created_at", { ascending: false }),
      ]);
      setRelated({ quotations: quotations.data ?? [], enquiries: enquiries.data ?? [], invoices: invoices.data ?? [] });
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load customer history."); }
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      const supabase = createSupabaseBrowser();
      const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value || null]));
      if (editing) { const { error } = await supabase.from("customers").update(payload).eq("id", editing); if (error) throw error; } else { const { error } = await supabase.from("customers").insert(payload); if (error) throw error; }
      setForm(empty); setEditing(null); setMessage("Customer saved."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save the customer."); }
  }
  async function remove(item: Customer) {
    if (!window.confirm(`Delete "${item.name}"? Related records will be retained where possible.`)) return;
    try { const supabase = createSupabaseBrowser(); const { error } = await supabase.from("customers").delete().eq("id", item.id); if (error) throw error; setMessage("Customer deleted."); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : "Customer could not be deleted because related records exist."); }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Customers</h1>
      <form onSubmit={submit} className="mt-7 grid gap-5 bg-white p-6 sm:grid-cols-2">
        <label><span className="field-label">Customer name</span><input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label><span className="field-label">Company name</span><input className="field" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} /></label>
        <label><span className="field-label">Phone</span><input className="field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
        <label><span className="field-label">Email</span><input className="field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="sm:col-span-2"><span className="field-label">Address</span><input className="field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
        <label className="sm:col-span-2"><span className="field-label">Notes</span><textarea className="field" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        {message && <p className="sm:col-span-2 border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
        <div className="flex gap-3 sm:col-span-2"><button className="button button-primary" type="submit">{editing ? "Save changes" : "Add customer"}</button>{editing && <button type="button" className="button" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}</div>
      </form>
      <input className="field mt-8 max-w-md" placeholder="Search customers" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[700px] border-collapse bg-white text-sm"><thead className="bg-[#173F32] text-white"><tr><th className="p-3 text-left">Customer</th><th className="p-3 text-left">Contact</th><th className="p-3">Actions</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id} className="border-b"><td className="p-3"><b>{item.name}</b><p className="text-xs text-[#242824]/60">{item.company_name}</p></td><td className="p-3">{item.phone}<br />{item.email}</td><td className="p-3"><div className="flex justify-center gap-2"><button type="button" className="icon-button" onClick={() => view(item)}>View</button><button type="button" className="icon-button" onClick={() => { setEditing(item.id); setForm({ name: item.name, company_name: item.company_name ?? "", phone: item.phone ?? "", email: item.email ?? "", address: item.address ?? "", notes: item.notes ?? "" }); }}>Edit</button><button type="button" className="icon-button text-red-700" onClick={() => remove(item)}>Delete</button></div></td></tr>)}</tbody></table></div>
      {selected && <div className="fixed inset-0 z-[80] flex justify-end bg-[#173F32]/30"><div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6"><div className="flex justify-between"><h2 className="font-serif text-2xl font-bold text-[#173F32]">{selected.name}</h2><button type="button" className="icon-button" onClick={() => setSelected(null)}>Close</button></div><p className="mt-3 text-sm">{selected.phone} · {selected.email}</p><section className="mt-7"><h3 className="font-bold text-[#795238]">Quotations</h3>{related.quotations.map((item) => <p key={item.id} className="mt-2 border-b py-2 text-sm">{item.quotation_number} · {item.status}</p>)}</section><section className="mt-7"><h3 className="font-bold text-[#795238]">Enquiries</h3>{related.enquiries.map((item) => <p key={item.id} className="mt-2 border-b py-2 text-sm">{item.project_type ?? "General"} · {item.status}</p>)}</section><section className="mt-7"><h3 className="font-bold text-[#795238]">Invoices</h3>{related.invoices.map((item) => <p key={item.id} className="mt-2 border-b py-2 text-sm">{item.invoice_number} · {item.payment_status}</p>)}</section></div></div>}
    </div>
  );
}
