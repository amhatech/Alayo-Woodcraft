"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { calculateQuotation, amountToWords } from "@/lib/calculations";
import { nextQuotationNumber } from "@/lib/quotation-number";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type Row = { description: string; unit: string; quantity: number; price: number };
type AdditionalExpense = { label: string; amount: number };

export default function NewQuotation() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editingId = searchParams.get("id");
  const duplicateId = searchParams.get("duplicate");
  const [rows, setRows] = useState<Row[]>([{ description: "", unit: "Pieces", quantity: 1, price: 0 }]);
  const [discount, setDiscount] = useState(0);
  const [labour, setLabour] = useState(0);
  const [transportation, setTransportation] = useState(0);
  const [expenses, setExpenses] = useState<AdditionalExpense[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [projectDuration, setProjectDuration] = useState("");
  const [scopeInclusions, setScopeInclusions] = useState("");
  const [scopeExclusions, setScopeExclusions] = useState("");
  const [warranty, setWarranty] = useState("");
  const [validity, setValidity] = useState("14 days");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");
  const [status, setStatus] = useState("Draft");
  const [quotationNumber, setQuotationNumber] = useState("");
  const [materials, setMaterials] = useState<{ id: string; name: string; unit: string; current_price: number }[]>([]);
  const [customers, setCustomers] = useState<{ id: string; name: string; company_name: string | null; phone: string | null }[]>([]);
  const [settings, setSettings] = useState<{ address?: string | null; phone?: string | null; email?: string | null; payment_details?: string | null; signature_url?: string | null; validity_days?: number | null; quotation_terms?: string | null } | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const charges = [{ amount: labour }, { amount: transportation }, ...expenses.map((expense) => ({ amount: expense.amount }))];
  const totals = calculateQuotation(rows.map((r) => ({ quantity: r.quantity, unit_price: r.price })), charges, discount);

  useEffect(() => {
    (async () => {
      try {
        const supabase = createSupabaseBrowser();
        const [materialResult, customerResult, settingsResult, quoteResult] = await Promise.all([
          supabase.from("materials").select("id,name,unit,current_price").order("name"),
          supabase.from("customers").select("id,name,company_name,phone").order("name"),
          supabase.from("business_settings").select("*").eq("id", 1).maybeSingle(),
          supabase.from("quotations").select("quotation_number").order("created_at", { ascending: false }).limit(1),
        ]);
        const loadError = [materialResult.error, customerResult.error, settingsResult.error, quoteResult.error].find(Boolean);
        if (loadError) throw loadError;
        setMaterials(materialResult.data ?? []);
        setCustomers(customerResult.data ?? []);
        setSettings(settingsResult.data);
        setValidity(settingsResult.data?.validity_days ? `${settingsResult.data.validity_days} days` : "14 days");
        setTerms(settingsResult.data?.quotation_terms ?? "");
        if (!editingId && !duplicateId) {
          if (!editingId && !duplicateId) setQuotationNumber(nextQuotationNumber(quoteResult.data?.[0]?.quotation_number ?? null));
        }
      } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load quotation data."); }
    })();
  }, [editingId, duplicateId]);

  useEffect(() => {
    if (!editingId && !duplicateId) return;
    (async () => {
      try {
        const supabase = createSupabaseBrowser();
        const id = editingId ?? duplicateId;
        const { data: quote, error } = await supabase.from("quotations").select("*").eq("id", id).single();
        if (error) throw error;
        const { data: items } = await supabase.from("quotation_items").select("*").eq("quotation_id", id).order("sort_order");
        setCustomerName(quote.customer_name);
        setCustomerPhone(quote.customer_phone ?? "");
        setCustomerId(quote.customer_id);
        setCompanyName(quote.company_name ?? "");
        setProjectName(quote.project_name ?? "");
        setProjectLocation(quote.project_location ?? "");
        setProjectDuration(quote.project_duration ?? "");
        setScopeInclusions(quote.scope_inclusions ?? "");
        setScopeExclusions(quote.scope_exclusions ?? "");
        setWarranty(quote.warranty ?? "");
        setDiscount(Number(quote.discount));
        setLabour(Number(quote.labour_charges ?? 0));
        setTransportation(Number(quote.transportation_charges ?? 0));
        setExpenses(Array.isArray(quote.additional_expenses) ? quote.additional_expenses : []);
        setValidity(quote.validity ?? "14 days");
        setNotes(quote.notes ?? "");
        setTerms(quote.terms ?? "");
        setStatus(duplicateId ? "Draft" : quote.status);
        setQuotationNumber(duplicateId ? "" : quote.quotation_number);
        setRows((items ?? []).map((item) => ({ description: item.description, unit: item.unit, quantity: Number(item.quantity), price: Number(item.unit_price) })));
      } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load quotation."); }
    })();
  }, [editingId, duplicateId]);

  function update(index: number, field: keyof Row, value: string | number) {
    setRows((current) => current.map((row, i) => i === index ? { ...row, [field]: value } : row));
  }
  function selectMaterial(index: number, materialId: string) {
    const material = materials.find((item) => item.id === materialId);
    if (!material) return;
    setRows((current) => current.map((row, i) => i === index ? { ...row, description: material.name, unit: material.unit, price: Number(material.current_price) } : row));
  }
  async function save() {
    if (!customerName.trim()) { setMessage("Enter a customer name."); return; }
    if (rows.some((row) => !row.description.trim())) { setMessage("Every quotation item needs a description."); return; }
    setSaving(true); setMessage("");
    try {
      const supabase = createSupabaseBrowser();
      const payload = {
        customer_id: customerId,
        customer_name: customerName,
        customer_phone: customerPhone || null,
        company_name: companyName || null,
        project_name: projectName || null,
        project_location: projectLocation || null,
        project_duration: projectDuration || null,
        scope_inclusions: scopeInclusions || null,
        scope_exclusions: scopeExclusions || null,
        warranty: warranty || null,
        subtotal: totals.subtotal,
        additional_charges: totals.additional,
        discount,
        grand_total: totals.grandTotal,
        status,
        validity,
        payment_terms: null,
        notes: notes || null,
        terms: terms || null,
        labour_charges: labour,
        transportation_charges: transportation,
        additional_expenses: expenses,
        validity_days: Number.parseInt(validity) || 14,
      };
      const itemRows = rows.map((row, index) => ({
        description: row.description,
        unit: row.unit,
        quantity: row.quantity,
        unit_price: row.price,
        sort_order: index,
      }));
      const { data, error } = await supabase.rpc("save_quotation_with_details", {
        p_quotation_id: duplicateId ? null : editingId,
        p_quotation: payload,
        p_items: itemRows,
        p_duplicate: Boolean(duplicateId),
      });
      if (error) throw error;
      const saved = Array.isArray(data) ? data[0] : data;
      if (!saved?.id || !saved.quotation_number) throw new Error("The quotation was saved, but the server did not return its reference.");
      setQuotationNumber(saved.quotation_number);
      setMessage(`Quotation ${saved.quotation_number} saved.`);
      router.replace(`/admin/quotations/new?id=${saved.id}`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save the quotation."); }
    finally { setSaving(false); }
  }
  async function downloadPdf() {
    setMessage("");
    try {
      let signatureDataUrl: string | undefined;
      if (settings?.signature_url) {
        const supabase = createSupabaseBrowser();
        const { data, error } = await supabase.storage.from("alayo-settings").download(settings.signature_url);
        if (error) throw error;
        if (!data) throw new Error("The saved company signature could not be downloaded.");
        const imageUrl = URL.createObjectURL(data);
        try {
          const image = new Image();
          image.src = imageUrl;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Could not prepare the company signature for the PDF.");
          context.drawImage(image, 0, 0);
          signatureDataUrl = canvas.toDataURL("image/png");
        } finally {
          URL.revokeObjectURL(imageUrl);
        }
      }
      const { createQuotationPdf } = await import("@/lib/pdf");
      const doc = createQuotationPdf({
        number: quotationNumber || "AWC/QT/DRAFT",
        date: new Date().toLocaleDateString("en-NG"),
        customerName,
        customerPhone,
        companyName,
        projectName,
        projectLocation,
        projectDuration,
        scopeInclusions,
        scopeExclusions,
        warranty,
        validity,
        items: rows.map((row) => ({ description: row.description, unit: row.unit, quantity: row.quantity, unitPrice: row.price })),
        charges: [{ label: "Labour", amount: labour }, { label: "Transportation", amount: transportation }, ...expenses.filter((expense) => expense.label.trim() || expense.amount > 0).map((expense) => ({ label: expense.label.trim() || "Other expense", amount: expense.amount }))],
        discount,
        notes,
        terms,
        paymentDetails: settings?.payment_details ?? undefined,
        signatureDataUrl,
        companyAddress: settings?.address ?? undefined,
        companyPhone: settings?.phone ?? undefined,
        companyEmail: settings?.email ?? undefined,
      });
      doc.save("ALAYO-WOODCRAFT-QUOTATION.pdf");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not generate the quotation PDF.");
    }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">New quotation</h1>
      <div className="mt-7 grid gap-5 bg-white p-6 sm:grid-cols-2">
        <label><span className="field-label">Quotation number (assigned when saved)</span><input className="field" value={quotationNumber} readOnly aria-readonly="true" /></label>
        <label><span className="field-label">Customer</span><select className="field" value={customerId ?? ""} onChange={(event) => { const customer = customers.find((item) => item.id === event.target.value); setCustomerId(customer?.id ?? null); setCustomerName(customer?.name ?? ""); setCustomerPhone(customer?.phone ?? ""); setCompanyName(customer?.company_name ?? ""); }}><option value="">Select or enter below</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
        <label><span className="field-label">Customer name *</span><input className="field" value={customerName} onChange={(event) => { setCustomerName(event.target.value); setCustomerId(null); }} /></label>
        <label><span className="field-label">Customer phone</span><input className="field" type="tel" autoComplete="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} /></label>
        <label><span className="field-label">Company name</span><input className="field" value={companyName} onChange={(event) => setCompanyName(event.target.value)} /></label>
        <label><span className="field-label">Project name</span><input className="field" value={projectName} onChange={(event) => setProjectName(event.target.value)} /></label>
        <label><span className="field-label">Full project site address</span><input className="field" autoComplete="street-address" value={projectLocation} onChange={(event) => setProjectLocation(event.target.value)} /></label>
        <label><span className="field-label">Estimated project duration</span><input className="field" value={projectDuration} onChange={(event) => setProjectDuration(event.target.value)} placeholder="e.g. 3 weeks" /></label>
      </div>
      <div className="mt-7 overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead className="bg-[#173F32] text-left text-white"><tr><th className="p-3">Material / Description</th><th className="p-3">Unit</th><th className="p-3">Quantity</th><th className="p-3">Unit price</th><th className="p-3">Total</th><th className="p-3"></th></tr></thead>
            <tbody>{rows.map((row, index) => (
              <tr key={index} className="border-b">
                <td className="p-3"><select className="field mb-2" value="" onChange={(event) => selectMaterial(index, event.target.value)}><option value="">Select saved material</option>{materials.map((material) => <option key={material.id} value={material.id}>{material.name}</option>)}</select><input className="field" value={row.description} onChange={(event) => update(index, "description", event.target.value)} placeholder="Material, size, grade and finish"/></td>
                <td className="p-3"><input className="field" value={row.unit} onChange={(event) => update(index, "unit", event.target.value)}/></td>
                <td className="p-3"><input className="field" type="number" min="0" step="0.001" value={row.quantity} onChange={(event) => update(index, "quantity", Math.max(0, Number(event.target.value)))}/></td>
                <td className="p-3"><input className="field" type="number" min="0" step="0.01" value={row.price} onChange={(event) => update(index, "price", Math.max(0, Number(event.target.value)))}/></td>
                <td className="p-3 font-bold">₦{(row.quantity * row.price).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td className="p-3"><button type="button" className="text-xs font-bold text-red-700" disabled={rows.length === 1} onClick={() => setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))}>Remove</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <button type="button" className="m-4 text-sm font-bold text-[#795238]" onClick={() => setRows([...rows, { description: "", unit: "Pieces", quantity: 1, price: 0 }])}>+ Add item</button>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_340px]">
        <div className="grid gap-5 bg-white p-5">
          <label><span className="field-label">Status</span><select className="field" value={status} onChange={(event) => setStatus(event.target.value)}>{["Draft","Sent","Accepted","Rejected","Expired"].map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span className="field-label">Validity</span><input className="field" value={validity} onChange={(event) => setValidity(event.target.value)} /></label>
          <label><span className="field-label">Notes</span><textarea className="field min-h-24" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Quotation notes" /></label>
          <label><span className="field-label">Work included</span><textarea className="field min-h-24" value={scopeInclusions} onChange={(event) => setScopeInclusions(event.target.value)} placeholder="List the work, materials and services included in this quote." /></label>
          <label><span className="field-label">Work excluded</span><textarea className="field min-h-24" value={scopeExclusions} onChange={(event) => setScopeExclusions(event.target.value)} placeholder="List anything not included, such as painting or electrical work." /></label>
          <label><span className="field-label">Workmanship warranty (optional)</span><textarea className="field min-h-20" value={warranty} onChange={(event) => setWarranty(event.target.value)} placeholder="State the warranty period and what it covers." /></label>
          <label><span className="field-label">Terms</span><textarea className="field min-h-24" value={terms} onChange={(event) => setTerms(event.target.value)} placeholder="Payment and project terms" /></label>
        </div>
        <div className="bg-[#F2EEE4] p-5">
          <label className="field-label">Labour</label><input className="field" type="number" min="0" step="0.01" value={labour} onChange={(event) => setLabour(Math.max(0, Number(event.target.value)))}/>
          <label className="field-label mt-4">Transportation</label><input className="field" type="number" min="0" step="0.01" value={transportation} onChange={(event) => setTransportation(Math.max(0, Number(event.target.value)))}/>
          <div className="mt-4"><p className="field-label">Other expenses</p>{expenses.map((expense, index) => <div key={index} className="mb-2 grid grid-cols-[1fr_110px] gap-2"><input className="field" aria-label={`Other expense ${index + 1} description`} placeholder="Description" value={expense.label} onChange={(event) => setExpenses((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))}/><input className="field" aria-label={`Other expense ${index + 1} amount`} type="number" min="0" step="0.01" value={expense.amount} onChange={(event) => setExpenses((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, amount: Math.max(0, Number(event.target.value)) } : item))}/></div>)}<button type="button" className="text-xs font-bold text-[#795238]" onClick={() => setExpenses((current) => [...current, { label: "", amount: 0 }])}>+ Add other expense</button></div>
          <label className="field-label mt-4">Discount</label><input className="field" type="number" min="0" value={discount} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}/>
          <div className="mt-5 border-t border-[#173F32]/15 pt-4 text-sm"><p className="flex justify-between"><span>Subtotal</span><b>₦{totals.subtotal.toLocaleString("en-NG")}</b></p><p className="mt-2 flex justify-between"><span>Grand total</span><b className="text-xl text-[#173F32]">₦{totals.grandTotal.toLocaleString("en-NG")}</b></p></div>
          <p className="mt-3 text-xs italic text-[#242824]/65">{amountToWords(totals.grandTotal)}</p>
          {message && <p role="status" className="mt-4 text-xs">{message}</p>}
          <button type="button" className="button button-primary mt-5 w-full" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save quotation"}</button>
          <button type="button" className="button button-outline !border-[#173F32]/20 !text-[#173F32] mt-3 w-full" onClick={downloadPdf}>Generate PDF</button>
        </div>
      </div>
    </div>
  );
}
