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
  charges: { label: string; amount: number }[];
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
  const summaryRows = [
    ["Subtotal", invoice.subtotal],
    ...invoice.charges.map((charge) => [charge.label, charge.amount] as [string, number]),
    ["Discount", invoice.discount],
    ["GRAND TOTAL", invoice.grandTotal],
    ["PAID", invoice.paid],
    ["OUTSTANDING", Math.max(0, invoice.grandTotal - invoice.paid)],
  ];
  autoTable(doc, {
    startY: y,
    body: summaryRows.map(([label, amount]) => [
      label,
      `N${Number(amount).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    ]),
    theme: "plain",
    tableWidth: 82,
    margin: { left: 112, right: 16, bottom: 20 },
    styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
    columnStyles: { 0: { cellWidth: 48 }, 1: { cellWidth: 34, halign: "right" } },
    didParseCell(data) {
      if (data.row.index === summaryRows.length - 3 || data.row.index === summaryRows.length - 1) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.textColor = [23, 63, 50];
        data.cell.styles.fillColor = [248, 246, 240];
      }
    },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  doc.setTextColor(36, 40, 36);
  doc.setFont("helvetica", "italic");
  const amountLines = doc.splitTextToSize(amountToWords(invoice.grandTotal), 178) as string[];
  for (const line of amountLines) {
    if (y > 276) { doc.addPage(); y = 18; }
    doc.text(line, 16, y);
    y += 5;
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("ALAYO WOODCRAFT", 105, 292, { align: "center" });
  return doc;
}
