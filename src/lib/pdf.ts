import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { calculateQuotation, amountToWords } from "./calculations";

export type PdfQuotation = {
  number: string;
  date: string;
  validity?: string;
  customerName: string;
  companyName?: string;
  projectName?: string;
  projectLocation?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  items: { description: string; unit: string; quantity: number; unitPrice: number }[];
  charges?: { label: string; amount: number }[];
  discount?: number;
  notes?: string;
  terms?: string;
};

export function createQuotationPdf(q: PdfQuotation) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  doc.setFillColor(23, 63, 50);
  doc.rect(0, 0, 210, 38, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text("ALAYO", 16, 18);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("WOODCRAFT", 17, 24);
  doc.setFontSize(9);
  doc.text("Quality Woodwork. Stronger Structures. Lasting Impressions.", 16, 31);
  doc.setFontSize(9);
  doc.text(q.companyPhone ?? "081 4173 4044", 194, 17, { align: "right" });
  if (q.companyEmail) doc.text(q.companyEmail, 194, 23, { align: "right" });
  if (q.companyAddress) doc.text(q.companyAddress, 194, 29, { align: "right" });

  doc.setTextColor(36, 40, 36);
  doc.setFont("times", "bold");
  doc.setFontSize(24);
  doc.text("QUOTATION", 16, 52);
  doc.setDrawColor(197, 164, 90);
  doc.setLineWidth(1);
  doc.line(16, 55, 194, 55);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("CUSTOMER", 16, 64);
  doc.setFont("helvetica", "normal");
  doc.text(q.customerName, 16, 70);
  if (q.companyName) doc.text(q.companyName, 16, 75);
  if (q.projectName) doc.text(q.projectName, 16, q.companyName ? 80 : 75);
  if (q.projectLocation) doc.text(q.projectLocation, 16, q.projectName ? (q.companyName ? 85 : 80) : (q.companyName ? 80 : 75));

  doc.setFont("helvetica", "bold");
  doc.text("Quotation No.", 125, 64);
  doc.text("Date", 125, 74);
  doc.text("Validity", 125, 84);
  doc.setFont("helvetica", "normal");
  doc.text(q.number, 194, 64, { align: "right" });
  doc.text(q.date, 194, 74, { align: "right" });
  doc.text(q.validity ?? "As agreed", 194, 84, { align: "right" });

  const totals = calculateQuotation(
    q.items.map((item) => ({ quantity: item.quantity, unit_price: item.unitPrice })),
    q.charges?.map((charge) => ({ amount: charge.amount })) ?? [],
    q.discount ?? 0
  );
  autoTable(doc, {
    startY: 92,
    head: [["S/N", "Description", "Unit", "Qty", "Unit price", "Total"]],
    body: q.items.map((item, index) => [
      String(index + 1),
      item.description,
      item.unit,
      String(item.quantity),
      `N${item.unitPrice.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`,
      `N${(item.quantity * item.unitPrice).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`,
    ]),
    styles: { fontSize: 8, cellPadding: 3, overflow: "linebreak" },
    headStyles: { fillColor: [23, 63, 50], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 246, 240] },
  });

  let y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  if (y + 60 > 255) {
    doc.addPage();
    y = 20;
  }
  doc.setFillColor(248, 246, 240);
  doc.roundedRect(125, y, 69, 32, 1, 1, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Subtotal", 131, y + 7);
  doc.text(`N${totals.subtotal.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`, 188, y + 7, { align: "right" });
  doc.text("Additional charges", 131, y + 14);
  doc.text(`N${totals.additional.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`, 188, y + 14, { align: "right" });
  doc.text("Discount", 131, y + 21);
  doc.text(`N${totals.discount.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`, 188, y + 21, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.setTextColor(23, 63, 50);
  doc.text("GRAND TOTAL", 131, y + 29);
  doc.text(`N${totals.grandTotal.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`, 188, y + 29, { align: "right" });

  y += 42;
  doc.setTextColor(36, 40, 36);
  if (y + 15 > 255) {
    doc.addPage();
    y = 18;
  }
  doc.setFont("helvetica", "bold");
  doc.text("AMOUNT IN WORDS", 16, y);
  doc.setFont("helvetica", "italic");
  const amountLines = doc.splitTextToSize(amountToWords(totals.grandTotal), 178) as string[];
  for (const line of amountLines) {
    if (y + 7 > 255) { doc.addPage(); y = 18; }
    doc.text(line, 16, y + 7);
    y += 5;
  }
  y += 7;
  for (const [heading, text] of [
    ["NOTES", q.notes ?? "Subject to agreement and site inspection."],
    ["TERMS", q.terms ?? "Payment terms will be agreed in writing."],
  ]) {
    const lines = doc.splitTextToSize(text, 178) as string[];
    if (y + 12 > 255) { doc.addPage(); y = 18; }
    doc.setFont("helvetica", "bold");
    doc.text(heading, 16, y);
    doc.setFont("helvetica", "normal");
    y += 7;
    for (const line of lines) {
      if (y > 255) { doc.addPage(); y = 18; }
      doc.text(line, 16, y);
      y += 5;
    }
    y += 4;
  }
  if (y + 28 > 255) { doc.addPage(); y = 220; }
  doc.setDrawColor(36, 40, 36);
  doc.line(16, y + 10, 90, y + 10);
  doc.setFont("helvetica", "bold");
  doc.text("Prepared by", 16, y + 16);
  doc.line(120, y + 10, 194, y + 10);
  doc.text("Authorised signature", 120, y + 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("ALAYO WOODCRAFT", 105, 292, { align: "center" });
  return doc;
}
