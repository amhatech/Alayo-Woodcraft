"use client";

import { useState } from "react";
import { calculateQuotation, amountToWords } from "@/lib/calculations";

type Row = { description: string; unit: string; quantity: number; price: number };

export default function NewQuotation() {
  const [rows, setRows] = useState<Row[]>([{ description: "", unit: "Pieces", quantity: 1, price: 0 }]);
  const [discount, setDiscount] = useState(0);
  const [charges, setCharges] = useState(0);
  const totals = calculateQuotation(rows.map((r) => ({ quantity: r.quantity, unit_price: r.price })), [{ amount: charges }], discount);
  function update(index: number, field: keyof Row, value: string | number) {
    setRows((current) => current.map((row, i) => i === index ? { ...row, [field]: value } : row));
  }
  function downloadPdf() {
    import("@/lib/pdf").then(({ createQuotationPdf }) => {
      const doc = createQuotationPdf({
        number: "AWC/QT/2026/0001",
        date: new Date().toLocaleDateString("en-NG"),
        customerName: "Customer",
        items: rows.map((row) => ({ description: row.description, unit: row.unit, quantity: row.quantity, unitPrice: row.price })),
        charges: [{ label: "Additional charges", amount: charges }],
        discount,
      });
      doc.save("ALAYO-WOODCRAFT-QUOTATION.pdf");
    });
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">New quotation</h1>
      <div className="mt-7 overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead className="bg-[#173F32] text-left text-white"><tr><th className="p-3">Description</th><th className="p-3">Unit</th><th className="p-3">Quantity</th><th className="p-3">Unit price</th><th className="p-3">Total</th></tr></thead>
            <tbody>{rows.map((row, index) => (
              <tr key={index} className="border-b"><td className="p-3"><input className="field" value={row.description} onChange={(e) => update(index, "description", e.target.value)} placeholder="Item description"/></td><td className="p-3"><input className="field" value={row.unit} onChange={(e) => update(index, "unit", e.target.value)}/></td><td className="p-3"><input className="field" type="number" min="0" step="0.01" value={row.quantity} onChange={(e) => update(index, "quantity", Math.max(0, Number(e.target.value)))}/></td><td className="p-3"><input className="field" type="number" min="0" step="0.01" value={row.price} onChange={(e) => update(index, "price", Math.max(0, Number(e.target.value)))}/></td><td className="p-3 font-bold">₦{(row.quantity * row.price).toLocaleString("en-NG")}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <button type="button" className="m-4 text-sm font-bold text-[#795238]" onClick={() => setRows([...rows, { description: "", unit: "Pieces", quantity: 1, price: 0 }])}>+ Add item</button>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_340px]">
        <textarea className="field min-h-32" placeholder="Quotation notes and terms"/>
        <div className="bg-[#F2EEE4] p-5">
          <label className="field-label">Additional charges</label><input className="field" type="number" min="0" value={charges} onChange={(e) => setCharges(Math.max(0, Number(e.target.value)))}/>
          <label className="field-label mt-4">Discount</label><input className="field" type="number" min="0" value={discount} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}/>
          <div className="mt-5 border-t border-[#173F32]/15 pt-4 text-sm"><p className="flex justify-between"><span>Subtotal</span><b>₦{totals.subtotal.toLocaleString("en-NG")}</b></p><p className="mt-2 flex justify-between"><span>Grand total</span><b className="text-xl text-[#173F32]">₦{totals.grandTotal.toLocaleString("en-NG")}</b></p></div>
          <p className="mt-3 text-xs italic text-[#242824]/65">{amountToWords(totals.grandTotal)}</p>
          <button type="button" className="button button-primary mt-5 w-full" onClick={downloadPdf}>Generate PDF</button>
        </div>
      </div>
    </div>
  );
}
