import { EmptyState } from "@/components/empty-state";

export default function AdminProjects() {
  return <><h1 className="font-serif text-3xl font-bold text-[#173F32]">Projects</h1><div className="mt-7"><EmptyState title="No projects added" message="Supabase connection and project uploads can be configured in Settings." /></div></>;
}
