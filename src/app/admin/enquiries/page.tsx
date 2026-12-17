import { EmptyState } from "@/components/empty-state";

export default function AdminEnquiries() {
  return <><h1 className="font-serif text-3xl font-bold text-[#173F32]">Enquiries</h1><div className="mt-7"><EmptyState title="No enquiries" message="Public contact and quotation submissions will appear here." /></div></>;
}
