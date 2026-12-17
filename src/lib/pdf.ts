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
  doc.text("081 4173 4044", 194, 17, { align: "right" });
  doc.text("2348141734044", 194, 23, { align: "right" });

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
  doc.setFont("helvetica", "bold");
  doc.text("AMOUNT IN WORDS", 16, y);
  doc.setFont("helvetica", "italic");
  doc.text(amountToWords(totals.grandTotal), 16, y + 7);
  y += 20;
  doc.setFont("helvetica", "bold");
  doc.text("NOTES & TERMS", 16, y);
  doc.setFont("helvetica", "normal");
  doc.text(doc.splitTextToSize(q.notes ?? "Subject to agreement and site inspection.", 178), 16, y + 7);
  doc.text(doc.splitTextToSize(q.terms ?? "Payment terms will be agreed in writing.", 178), 16, y + 20);
  doc.setDrawColor(36, 40, 36);
  doc.line(16, 270, 90, 270);
  doc.setFont("helvetica", "bold");
  doc.text("Prepared by", 16, 276);
  doc.line(120, 270, 194, 270);
  doc.text("Authorised signature", 120, 276);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("ALAYO WOODCRAFT", 105, 292, { align: "center" });
  return doc;
}
