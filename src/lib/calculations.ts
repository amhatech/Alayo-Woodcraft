export type QuotationItem = { quantity: number; unit_price: number };
export type AdditionalCharge = { amount: number };

export function moneyToCents(amount: number) {
  return Math.round(amount * 100);
}

export function calculateQuotation(items: QuotationItem[], charges: AdditionalCharge[] = [], discount = 0) {
  const subtotal = items.reduce((sum, item) => sum + moneyToCents(item.quantity * item.unit_price), 0) / 100;
  const additional = charges.reduce((sum, charge) => sum + moneyToCents(charge.amount), 0) / 100;
  const grandTotal = (moneyToCents(subtotal) + moneyToCents(additional) - moneyToCents(discount)) / 100;
  return { subtotal, additional, discount, grandTotal: Math.max(0, grandTotal) };
}

const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function underOneHundred(value: number): string {
  if (value < 20) return ones[value];
  const rest = value % 10;
  return `${tens[Math.floor(value / 10)]}${rest ? "-" + ones[rest] : ""}`;
}

function underOneThousand(value: number): string {
  if (value < 100) return underOneHundred(value);
  const remainder = value % 100;
  return `${ones[Math.floor(value / 100)]} Hundred${remainder ? " and " + underOneHundred(remainder) : ""}`;
}

export function amountToWords(amount: number): string {
  const naira = Math.max(0, Math.floor(amount));
  if (naira === 0) return "Zero Naira Only.";
  const parts: string[] = [];
  const scales = [[1_000_000_000, "Billion"], [1_000_000, "Million"], [1_000, "Thousand"]] as const;
  let remaining = naira;
  for (const [scale, name] of scales) {
    const count = Math.floor(remaining / scale);
    if (count) parts.push(`${underOneThousand(count)} ${name}`);
    remaining %= scale;
  }
  if (remaining) parts.push(underOneThousand(remaining));
  return `${parts.join(", ")} Naira Only.`;
}
