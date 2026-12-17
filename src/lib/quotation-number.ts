export function nextQuotationNumber(latestNumber: string | null, year = new Date().getFullYear()) {
  const match = latestNumber?.match(/AWC\/QT\/(\d{4})\/(\d+)/);
  const next = match && Number(match[1]) === year ? Number(match[2]) + 1 : 1;
  return `AWC/QT/${year}/${String(next).padStart(4, "0")}`;
}
