import { EmptyState } from "@/components/empty-state";

export default function AdminCustomers() {
  return <><h1 className="font-serif text-3xl font-bold text-[#173F32]">Customers</h1><div className="mt-7"><EmptyState title="No customer records" message="Customer records will appear after enquiries or quotations are created." /></div></>;
}
