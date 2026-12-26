"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

type Invoice = { id: string; invoice_number: string; quotation_id: string | null; customer_id: string | null; customer_name: string; company_name: string | null; subtotal: number; additional_charges: number; labour_charges: number; transportation_charges: number; additional_expenses: { label: string; amount: number | string }[] | null; discount: number; grand_total: number; issue_date: string; due_date: string | null; payment_status: string };
type InvoiceItem = { description: string; unit: string; quantity: number | string; unit_price: number | string };

export function InvoiceManager() {
  const [items, setItems] = useState<Invoice[]>([]);
  const [accepted, setAccepted] = useState<{ id: string; quotation_number: string; customer_name: string }[]>([]);
  const [selectedQuote, setSelectedQuote] = useState("");
  const [payments, setPayments] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentReference, setPaymentReference] = useState("");

  async function load() {
    try {
      const supabase = createSupabaseBrowser();
      const [invoiceResult, quoteResult, paymentResult] = await Promise.all([
        supabase.from("invoices").select("*").order("created_at", { ascending: false }),
        supabase.from("quotations").select("id,quotation_number,customer_name").eq("status", "Accepted"),
        supabase.from("invoice_payments").select("invoice_id,amount"),
      ]);
      const loadError = [invoiceResult.error, quoteResult.error, paymentResult.error].find(Boolean);
      if (loadError) throw loadError;
      setItems(invoiceResult.data ?? []);
      setAccepted(quoteResult.data ?? []);
      const totals: Record<string, number> = {};
      for (const payment of paymentResult.data ?? []) totals[payment.invoice_id] = (totals[payment.invoice_id] ?? 0) + Number(payment.amount);
      setPayments(totals);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load invoices."); }
  }
  useEffect(() => { void Promise.resolve().then(load); }, []);

  async function createFromQuotation() {
    if (!selectedQuote) { setMessage("Select an accepted quotation."); return; }
    try {
      const supabase = createSupabaseBrowser();
      const { data, error } = await supabase.rpc("create_invoice_from_quotation_with_details", {
        p_quotation_id: selectedQuote,
        p_due_date: null,
      });
      if (error) throw error;
      const created = Array.isArray(data) ? data[0] : data;
      if (!created?.invoice_number) throw new Error("Invoice creation did not return an invoice number.");
      setSelectedQuote("");
      setMessage(`Invoice ${created.invoice_number} created.`);
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create invoice."); }
  }

  async function recordPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paymentInvoice) return;
    const amount = Number(paymentAmount);
    const outstanding = Math.max(0, Number(paymentInvoice.grand_total) - (payments[paymentInvoice.id] ?? 0));
    if (!Number.isFinite(amount) || amount <= 0 || amount > outstanding) {
      setMessage(`Enter a payment greater than zero and no more than the outstanding ₦${outstanding.toLocaleString("en-NG")}.`);
      return;
    }
    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.rpc("record_invoice_payment", {
        p_invoice_id: paymentInvoice.id,
        p_amount: amount,
        p_payment_date: new Date().toISOString().slice(0, 10),
        p_payment_method: paymentMethod || null,
        p_reference: paymentReference || null,
      });
      if (error) throw error;
      setMessage("Payment recorded.");
      setPaymentInvoice(null);
      setPaymentAmount("");
      setPaymentMethod("");
      setPaymentReference("");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not record payment."); }
  }

  async function download(invoice: Invoice) {
    try {
      const supabase = createSupabaseBrowser();
      const [itemResult, customerResult, settingsResult] = await Promise.all([
        supabase.from("invoice_items").select("*").eq("invoice_id", invoice.id).order("sort_order"),
        supabase.from("customers").select("name,company_name").eq("id", invoice.customer_id).maybeSingle(),
        supabase.from("business_settings").select("*").eq("id", 1).maybeSingle(),
      ]);
      const loadError = [itemResult.error, customerResult.error, settingsResult.error].find(Boolean);
      if (loadError) throw loadError;
      const { createInvoicePdf } = await import("@/lib/invoice-pdf");
      const detailedCharges = [
        { label: "Labour", amount: Number(invoice.labour_charges) },
        { label: "Transportation", amount: Number(invoice.transportation_charges) },
        ...(invoice.additional_expenses ?? []).filter((charge) => charge.label?.trim() || Number(charge.amount) > 0).map((charge) => ({ label: charge.label?.trim() || "Other expense", amount: Number(charge.amount) })),
      ];
      const detailedTotal = detailedCharges.reduce((sum, charge) => sum + charge.amount, 0);
      const charges = Math.abs(detailedTotal - Number(invoice.additional_charges)) < 0.01
        ? detailedCharges
        : [{ label: "Previously combined charges", amount: Number(invoice.additional_charges) }];
      const doc = createInvoicePdf({
        number: invoice.invoice_number,
        date: invoice.issue_date,
        dueDate: invoice.due_date ?? undefined,
        customerName: customerResult.data?.name ?? invoice.customer_name,
        companyName: customerResult.data?.company_name ?? invoice.company_name ?? undefined,
        items: ((itemResult.data ?? []) as InvoiceItem[]).map((item) => ({ description: item.description, unit: item.unit, quantity: Number(item.quantity), unitPrice: Number(item.unit_price) })),
        subtotal: Number(invoice.subtotal),
        charges,
        discount: Number(invoice.discount),
        grandTotal: Number(invoice.grand_total),
        paid: payments[invoice.id] ?? 0,
        companyAddress: settingsResult.data?.address,
        companyPhone: settingsResult.data?.phone,
        companyEmail: settingsResult.data?.email,
      });
      doc.save(`${invoice.invoice_number}.pdf`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not generate invoice PDF."); }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Invoices</h1>
      <div className="mt-7 flex flex-col gap-3 bg-white p-5 sm:flex-row"><select className="field" value={selectedQuote} onChange={(event) => setSelectedQuote(event.target.value)}><option value="">Select accepted quotation</option>{accepted.map((quote) => <option key={quote.id} value={quote.id}>{quote.quotation_number} — {quote.customer_name}</option>)}</select><button type="button" className="button button-primary" onClick={createFromQuotation}>Create invoice</button></div>
      {message && <p className="mt-5 border-l-2 border-[#795238] bg-white px-4 py-3 text-sm">{message}</p>}
      <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[800px] border-collapse bg-white text-sm"><thead className="bg-[#173F32] text-white"><tr><th className="p-3 text-left">Invoice</th><th className="p-3 text-right">Total</th><th className="p-3 text-right">Paid</th><th className="p-3 text-right">Outstanding</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead><tbody>{items.map((item) => { const paid = payments[item.id] ?? 0; const outstanding = Math.max(0, Number(item.grand_total) - paid); return <tr key={item.id} className="border-b"><td className="p-3 font-bold">{item.invoice_number}<p className="font-normal text-[#242824]/60">{item.customer_name}</p></td><td className="p-3 text-right">₦{Number(item.grand_total).toLocaleString("en-NG")}</td><td className="p-3 text-right">₦{paid.toLocaleString("en-NG")}</td><td className="p-3 text-right font-bold">₦{outstanding.toLocaleString("en-NG")}</td><td className="p-3">{item.payment_status}</td><td className="p-3"><div className="flex justify-center gap-2"><button type="button" className="icon-button" disabled={outstanding === 0} onClick={() => { setMessage(""); setPaymentInvoice(item); }}>Payment</button><button type="button" className="icon-button" onClick={() => download(item)}>PDF</button></div></td></tr>; })}</tbody></table></div>
      {paymentInvoice && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#173F32]/40 p-4" role="dialog" aria-modal="true" aria-labelledby="payment-title"><form onSubmit={recordPayment} className="w-full max-w-md space-y-4 bg-white p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase text-[#795238]">Record payment</p><h2 id="payment-title" className="mt-1 font-serif text-2xl font-bold text-[#173F32]">{paymentInvoice.invoice_number}</h2><p className="mt-2 text-sm">Balance: ₦{Math.max(0, Number(paymentInvoice.grand_total) - (payments[paymentInvoice.id] ?? 0)).toLocaleString("en-NG")}</p></div><button type="button" className="icon-button" onClick={() => setPaymentInvoice(null)}>Close</button></div><label className="block"><span className="field-label">Amount paid</span><input className="field" type="number" min="0.01" step="0.01" max={Math.max(0, Number(paymentInvoice.grand_total) - (payments[paymentInvoice.id] ?? 0))} required value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)} /></label><label className="block"><span className="field-label">Payment method (optional)</span><input className="field" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} /></label><label className="block"><span className="field-label">Reference (optional)</span><input className="field" value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} /></label><div className="flex justify-end gap-3"><button type="button" className="button" onClick={() => setPaymentInvoice(null)}>Cancel</button><button type="submit" className="button button-primary">Save payment</button></div></form></div>}
    </div>
  );
}
