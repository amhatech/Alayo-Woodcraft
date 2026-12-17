import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Our Projects", description: "View completed carpentry and structural woodwork projects from Alayo Woodcraft." };

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <p className="section-label">Project portfolio</p>
      <h1 className="section-title mt-4">Selected work</h1>
      <div className="mt-10"><EmptyState title="No projects published yet" message="Genuine completed projects will appear here once the business owner uploads and publishes work from the administration dashboard." /></div>
    </div>
  );
}
