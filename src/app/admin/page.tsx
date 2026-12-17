import Link from "next/link";
import { FileText, FolderKanban, Users, Package, Inbox, Settings } from "lucide-react";

const cards = [
  ["Projects", "Manage the project portfolio", "/admin/projects", FolderKanban],
  ["Services", "Publish and edit services", "/admin/services", Package],
  ["Quotations", "Create and manage quotations", "/admin/quotations", FileText],
  ["Customers", "Customer records and history", "/admin/customers", Users],
  ["Enquiries", "View submitted enquiries", "/admin/enquiries", Inbox],
  ["Settings", "Business profile and branding", "/admin/settings", Settings],
] as const;

export default function AdminDashboard() {
  return (
    <div>
      <p className="text-sm font-bold text-[#795238]">Administration</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-[#173F32]">Business dashboard</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([title, text, href, Icon]) => (
          <Link key={title} href={href} className="border border-[#173F32]/10 bg-white p-6 transition hover:border-[#173F32]/30">
            <Icon className="text-[#795238]" size={24}/>
            <h2 className="mt-5 font-serif text-xl font-bold text-[#173F32]">{title}</h2>
            <p className="mt-2 text-sm text-[#242824]/60">{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
