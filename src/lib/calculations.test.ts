import { describe, expect, it } from "vitest";
import { calculateQuotation, amountToWords } from "./calculations";
import { nextQuotationNumber } from "./quotation-number";

describe("quotation calculations", () => {
  it("calculates subtotal, charges, discount and grand total", () => {
    expect(calculateQuotation(
      [{ quantity: 2, unit_price: 12500 }, { quantity: 1.5, unit_price: 4000 }],
      [{ amount: 5000 }, { amount: 2500 }],
      3000
    )).toEqual({ subtotal: 31000, additional: 7500, discount: 3000, grandTotal: 35500 });
  });

  it("does not allow a negative grand total", () => {
    expect(calculateQuotation([{ quantity: 1, unit_price: 100 }], [], 500).grandTotal).toBe(0);
  });

  it("converts realistic Naira amounts to words", () => {
    expect(amountToWords(124100)).toBe("One Hundred and Twenty-Four Thousand, One Hundred Naira Only.");
  });

  it("increments quotation numbers without duplication", () => {
    expect(nextQuotationNumber("AWC/QT/2026/0042", 2026)).toBe("AWC/QT/2026/0043");
    expect(nextQuotationNumber(null, 2026)).toBe("AWC/QT/2026/0001");
  });
});
