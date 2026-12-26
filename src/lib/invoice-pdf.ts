import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { amountToWords } from "./calculations";

export type InvoicePdf = {
  number: string;
  date: string;
  dueDate?: string;
  customerName: string;
  companyName?: string;
  items: { description: string; unit: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  additionalCharges: number;
  discount: number;
  grandTotal: number;
  paid: number;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
};

export function createInvoicePdf(invoice: InvoicePdf) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  doc.setFillColor(23, 63, 50);
  doc.rect(0, 0, 210, 38, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text("ALAYO WOODCRAFT", 16, 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(invoice.companyAddress ?? "", 16, 25);
  doc.text(invoice.companyPhone ?? "081 4173 4044", 194, 17, { align: "right" });
  if (invoice.companyEmail) doc.text(invoice.companyEmail, 194, 23, { align: "right" });
  doc.setTextColor(36, 40, 36);
  doc.setFont("times", "bold");
  doc.setFontSize(24);
  doc.text("INVOICE", 16, 52);
  doc.setDrawColor(197, 164, 90);
  doc.line(16, 55, 194, 55);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("BILL TO", 16, 64);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.customerName, 16, 70);
  if (invoice.companyName) doc.text(invoice.companyName, 16, 75);
  doc.setFont("helvetica", "bold");
  doc.text("Invoice No.", 125, 64);
  doc.text("Issue date", 125, 74);
  doc.text("Due date", 125, 84);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.number, 194, 64, { align: "right" });
  doc.text(invoice.date, 194, 74, { align: "right" });
  doc.text(invoice.dueDate ?? "As agreed", 194, 84, { align: "right" });
  autoTable(doc, {
    startY: 92,
    head: [["S/N", "Description", "Unit", "Qty", "Unit price", "Total"]],
    body: invoice.items.map((item, index) => [
      String(index + 1),
      item.description,
      item.unit,
      String(item.quantity),
      `N${item.unitPrice.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`,
      `N${(item.quantity * item.unitPrice).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`,
    ]),
    styles: { fontSize: 8, cellPadding: 3, overflow: "linebreak" },
    headStyles: { fillColor: [23, 63, 50], textColor: [255, 255, 255] },
  });
  let y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  if (y + 60 > 255) {
    doc.addPage();
    y = 20;
  }
  doc.setFillColor(248, 246, 240);
  doc.roundedRect(125, y, 69, 43, 1, 1, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  [
    ["Subtotal", invoice.subtotal],
    ["Additional charges", invoice.additionalCharges],
    ["Discount", invoice.discount],
  ].forEach(([label, amount], index) => {
    doc.text(String(label), 131, y + 7 + index * 7);
    doc.text(`N${Number(amount).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`, 188, y + 7 + index * 7, { align: "right" });
  });
  doc.setFont("helvetica", "bold");
  doc.text("PAID", 131, y + 28);
  doc.text(`N${invoice.paid.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`, 188, y + 28, { align: "right" });
  doc.text("OUTSTANDING", 131, y + 37);
  doc.text(`N${Math.max(0, invoice.grandTotal - invoice.paid).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`, 188, y + 37, { align: "right" });
  doc.setTextColor(36, 40, 36);
  doc.setFont("helvetica", "italic");
  doc.text(amountToWords(invoice.grandTotal), 16, y + 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("ALAYO WOODCRAFT", 105, 292, { align: "center" });
  return doc;
}
