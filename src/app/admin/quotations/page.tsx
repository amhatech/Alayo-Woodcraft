import Link from "next/link";
import { EmptyState } from "@/components/empty-state";

export default function AdminQuotations() {
  return (
    <div>
      <div className="flex items-center justify-between gap-4"><h1 className="font-serif text-3xl font-bold text-[#173F32]">Quotations</h1><Link className="button button-primary" href="/admin/quotations/new">New quotation</Link></div>
      <div className="mt-7"><EmptyState title="No quotations" message="Create a quotation to calculate totals and produce a professional A4 PDF." /></div>
    </div>
  );
}
