import { describe, expect, it } from "vitest";
import { createQuotationPdf } from "./pdf";
import { createInvoicePdf } from "./invoice-pdf";

describe("quotation and invoice PDFs", () => {
  it("shows labour and transportation as separate quotation charges", () => {
    const pdf = createQuotationPdf({
      number: "AWC/QT/2026/0001",
      date: "26/12/2026",
      customerName: "Ada Customer",
      customerPhone: "08012345678",
      projectLocation: "Lagos",
      projectDuration: "3 weeks",
      scopeInclusions: "Roof framing and installation",
      scopeExclusions: "Painting",
      warranty: "12 months on workmanship",
      paymentDetails: "Bank transfer details",
      items: [{ description: "Iroko timber, 50 x 150 mm", unit: "Pieces", quantity: 2, unitPrice: 10000 }],
      charges: [{ label: "Labour", amount: 5000 }, { label: "Transportation", amount: 2000 }],
      terms: "50% deposit",
    });

    const output = pdf.output();
    expect(output).toContain("Labour");
    expect(output).toContain("Transportation");
    expect(output).toContain("CUSTOMER ACCEPTANCE");
    expect(output).toContain("08012345678");
    expect(output).toContain("Estimated duration: 3 weeks");
    expect(output).toContain("WORK INCLUDED");
    expect(output).toContain("WORK EXCLUDED");
    expect(output).toContain("WORKMANSHIP WARRANTY");
    expect(output).toContain("PAYMENT DETAILS");
    expect(output).toContain("authorised signatory");
    expect(output).not.toContain("Additional charges");
  });

  it("preserves separate charges in invoice PDFs", () => {
    const pdf = createInvoicePdf({
      number: "AWC/INV/2026/0001",
      date: "26/12/2026",
      customerName: "Ada Customer",
      items: [{ description: "Iroko timber", unit: "Pieces", quantity: 2, unitPrice: 10000 }],
      subtotal: 20000,
      charges: [{ label: "Labour", amount: 5000 }, { label: "Transportation", amount: 2000 }],
      discount: 0,
      grandTotal: 27000,
      paid: 0,
    });

    const output = pdf.output();
    expect(output).toContain("Labour");
    expect(output).toContain("Transportation");
    expect(output).not.toContain("Additional charges");
  });
});
