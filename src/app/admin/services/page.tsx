import { EmptyState } from "@/components/empty-state";

export default function AdminServices() {
  return <><h1 className="font-serif text-3xl font-bold text-[#173F32]">Services</h1><div className="mt-7"><EmptyState title="No services published" message="Add and activate only confirmed services after Supabase is connected." /></div></>;
}
