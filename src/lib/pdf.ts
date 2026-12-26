import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { calculateQuotation, amountToWords } from "./calculations";

export type PdfQuotation = {
  number: string;
  date: string;
  validity?: string;
  customerName: string;
  customerPhone?: string;
  companyName?: string;
  projectName?: string;
  projectLocation?: string;
  projectDuration?: string;
  scopeInclusions?: string;
  scopeExclusions?: string;
  warranty?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  paymentDetails?: string;
  signatureDataUrl?: string;
  items: { description: string; unit: string; quantity: number; unitPrice: number }[];
  charges?: { label: string; amount: number }[];
  discount?: number;
  notes?: string;
  terms?: string;
};

function addSection(doc: jsPDF, heading: string, content: string, startY: number) {
  const lines = doc.splitTextToSize(content, 178) as string[];
  let y = startY;
  const requiredHeight = 8 + lines.length * 4.5;
  if (y + requiredHeight > 276) {
    doc.addPage();
    y = 18;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(36, 40, 36);
  doc.text(heading.toUpperCase(), 16, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  for (const line of lines) {
    if (y > 276) {
      doc.addPage();
      y = 18;
    }
    doc.text(line, 16, y);
    y += 4.5;
  }
  return y + 4;
}

function formatNaira(amount: number) {
  return `N${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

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

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  let companyY = 15;
  for (const detail of [q.companyPhone, q.companyEmail, q.companyAddress]) {
    if (!detail) continue;
    const lines = doc.splitTextToSize(detail, 76) as string[];
    doc.text(lines, 194, companyY, { align: "right" });
    companyY += Math.max(4, lines.length * 4);
  }

  doc.setTextColor(36, 40, 36);
  doc.setFont("times", "bold");
  doc.setFontSize(24);
  doc.text("QUOTATION", 16, 52);
  doc.setDrawColor(197, 164, 90);
  doc.setLineWidth(1);
  doc.line(16, 55, 194, 55);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("CUSTOMER / PROJECT", 16, 64);
  let customerY = 70;
  doc.setFont("helvetica", "normal");
  for (const detail of [
    q.customerName,
    q.companyName,
    q.customerPhone ? `Phone: ${q.customerPhone}` : undefined,
    q.projectName ? `Project: ${q.projectName}` : undefined,
    q.projectLocation ? `Site: ${q.projectLocation}` : undefined,
    q.projectDuration ? `Estimated duration: ${q.projectDuration}` : undefined,
  ]) {
    if (!detail) continue;
    const lines = doc.splitTextToSize(detail, 96) as string[];
    doc.text(lines, 16, customerY);
    customerY += lines.length * 4 + 1;
  }

  doc.setFont("helvetica", "bold");
  doc.text("Quotation No.", 125, 64);
  doc.text("Date", 125, 74);
  doc.text("Validity", 125, 84);
  doc.setFont("helvetica", "normal");
  doc.text(q.number, 194, 64, { align: "right" });
  doc.text(q.date, 194, 74, { align: "right" });
  doc.text(q.validity ?? "As agreed", 194, 84, { align: "right" });

  const tableStartY = Math.max(92, customerY + 2);
  if (tableStartY > 250) doc.addPage();
  autoTable(doc, {
    startY: tableStartY > 250 ? 18 : tableStartY,
    head: [["S/N", "Description / specification", "Unit", "Qty", "Unit price", "Total"]],
    body: q.items.map((item, index) => [
      String(index + 1),
      item.description,
      item.unit,
      String(item.quantity),
      formatNaira(item.unitPrice),
      formatNaira(item.quantity * item.unitPrice),
    ]),
    styles: { fontSize: 8, cellPadding: 3, overflow: "linebreak" },
    headStyles: { fillColor: [23, 63, 50], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 246, 240] },
    margin: { bottom: 20 },
  });

  const totals = calculateQuotation(
    q.items.map((item) => ({ quantity: item.quantity, unit_price: item.unitPrice })),
    q.charges?.map((charge) => ({ amount: charge.amount })) ?? [],
    q.discount ?? 0
  );
  let y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  const summaryRows = [
    ["Subtotal", formatNaira(totals.subtotal)],
    ...(q.charges ?? []).map((charge) => [charge.label, formatNaira(charge.amount)]),
    ["Discount", formatNaira(totals.discount)],
    ["GRAND TOTAL", formatNaira(totals.grandTotal)],
  ];
  autoTable(doc, {
    startY: y,
    body: summaryRows,
    theme: "plain",
    tableWidth: 86,
    margin: { left: 108, right: 16, bottom: 20 },
    styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
    columnStyles: { 0: { cellWidth: 52 }, 1: { cellWidth: 34, halign: "right" } },
    didParseCell(data) {
      if (data.row.index === summaryRows.length - 1) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.textColor = [23, 63, 50];
        data.cell.styles.fillColor = [248, 246, 240];
      }
    },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  y = addSection(doc, "Amount in words", amountToWords(totals.grandTotal), y);
  if (q.scopeInclusions) y = addSection(doc, "Work included", q.scopeInclusions, y);
  if (q.scopeExclusions) y = addSection(doc, "Work excluded", q.scopeExclusions, y);
  if (q.warranty) y = addSection(doc, "Workmanship warranty", q.warranty, y);
  y = addSection(doc, "Notes", q.notes ?? "Subject to agreement and site inspection.", y);
  if (q.paymentDetails) y = addSection(doc, "Payment details", q.paymentDetails, y);
  y = addSection(doc, "Terms and conditions", q.terms ?? "Payment and project terms will be agreed in writing.", y);

  if (y + 43 > 276) {
    doc.addPage();
    y = 18;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(36, 40, 36);
  doc.text("CUSTOMER ACCEPTANCE", 16, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("I accept this quotation and agree to the work, price and terms described above.", 16, y + 6);

  const signatureY = y + 27;
  doc.setDrawColor(36, 40, 36);
  doc.line(16, signatureY, 72, signatureY);
  doc.line(78, signatureY, 98, signatureY);
  doc.line(120, signatureY, 194, signatureY);
  if (q.signatureDataUrl) doc.addImage(q.signatureDataUrl, "PNG", 132, signatureY - 15, 48, 13);
  doc.setFontSize(7);
  doc.text("Customer signature", 16, signatureY + 5);
  doc.text("Date", 78, signatureY + 5);
  doc.text("For ALAYO WOODCRAFT - authorised signatory", 120, signatureY + 5);
  doc.setFontSize(8);
  doc.text("ALAYO WOODCRAFT", 105, 292, { align: "center" });
  return doc;
}
