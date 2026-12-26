import Link from "next/link";
import { FileText, FolderKanban, Users, Package, Inbox, Settings } from "lucide-react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { Reveal } from "@/components/reveal";

const cards = [
  ["Projects", "Manage the project portfolio", "/admin/projects", FolderKanban],
  ["Services", "Publish and edit services", "/admin/services", Package],
  ["Quotations", "Create and manage quotations", "/admin/quotations", FileText],
  ["Customers", "Customer records and history", "/admin/customers", Users],
  ["Enquiries", "View submitted enquiries", "/admin/enquiries", Inbox],
  ["Settings", "Business profile and branding", "/admin/settings", Settings],
] as const;

export default async function AdminDashboard() {
  let stats = { projects: 0, publishedProjects: 0, quotations: 0, pendingQuotations: 0, customers: 0 };
  let recentEnquiries: { id: string; customer_name: string; project_type: string | null; created_at: string }[] = [];
  let recentActivity: { label: string; date: string }[] = [];
  const supabase = await createSupabaseServer();
    const [projects, publishedProjects, quotations, pendingQuotations, customers, enquiries, recentQuotes, recentProjects] = await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("projects").select("id", { count: "exact", head: true }).eq("published", true),
      supabase.from("quotations").select("id", { count: "exact", head: true }),
      supabase.from("quotations").select("id", { count: "exact", head: true }).in("status", ["Draft", "Sent"]),
      supabase.from("customers").select("id", { count: "exact", head: true }),
      supabase.from("enquiries").select("id,customer_name,project_type,created_at").order("created_at", { ascending: false }).limit(5),
      supabase.from("quotations").select("quotation_number,created_at").order("created_at", { ascending: false }).limit(3),
      supabase.from("projects").select("title,created_at").order("created_at", { ascending: false }).limit(3),
    ]);
    const resultsWithErrors = [projects, publishedProjects, quotations, pendingQuotations, customers, enquiries, recentQuotes, recentProjects];
    const queryError = resultsWithErrors.find((result) => result.error)?.error;
    if (queryError) throw new Error(`Could not load dashboard data: ${queryError.message}`);
    stats = {
      projects: projects.count ?? 0,
      publishedProjects: publishedProjects.count ?? 0,
      quotations: quotations.count ?? 0,
      pendingQuotations: pendingQuotations.count ?? 0,
      customers: customers.count ?? 0,
    };
    recentEnquiries = enquiries.data ?? [];
    recentActivity = [
      ...(recentQuotes.data ?? []).map((item) => ({ label: `Quotation ${item.quotation_number}`, date: item.created_at })),
      ...(recentProjects.data ?? []).map((item) => ({ label: `Project ${item.title}`, date: item.created_at })),
    ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  return (
    <div>
      <p className="text-sm font-bold text-[#795238]">Administration</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-[#173F32]">Business dashboard</h1>
      <Reveal><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[["Total projects", stats.projects], ["Published", stats.publishedProjects], ["Total quotations", stats.quotations], ["Pending quotations", stats.pendingQuotations], ["Customers", stats.customers]].map(([label, value]) => (
          <div key={String(label)} className="border border-[#173F32]/10 bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-[#795238]">{label}</p><p className="mt-2 font-serif text-3xl font-bold text-[#173F32]">{value}</p></div>
        ))}
      </div></Reveal>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="border border-[#173F32]/10 bg-white p-6"><h2 className="font-serif text-xl font-bold text-[#173F32]">Recent enquiries</h2><div className="mt-4 divide-y">{recentEnquiries.length ? recentEnquiries.map((item) => <div key={item.id} className="py-3"><b className="text-sm">{item.customer_name}</b><p className="mt-1 text-xs text-[#242824]/60">{item.project_type ?? "General enquiry"} · {new Date(item.created_at).toLocaleDateString("en-NG")}</p></div>) : <p className="py-6 text-sm text-[#242824]/60">No enquiries received yet.</p>}</div></section>
        <section className="border border-[#173F32]/10 bg-white p-6"><h2 className="font-serif text-xl font-bold text-[#173F32]">Recent business activity</h2><div className="mt-4 divide-y">{recentActivity.length ? recentActivity.map((item, index) => <div key={`${item.label}-${index}`} className="py-3"><b className="text-sm">{item.label}</b><p className="mt-1 text-xs text-[#242824]/60">{new Date(item.date).toLocaleDateString("en-NG")}</p></div>) : <p className="py-6 text-sm text-[#242824]/60">No recent activity.</p>}</div></section>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([title, text, href, Icon]) => (
          <Link key={title} href={href} className="premium-card border border-[#173F32]/10 bg-white p-6 hover:border-[#173F32]/30">
            <Icon className="text-[#795238]" size={24}/>
            <h2 className="mt-5 font-serif text-xl font-bold text-[#173F32]">{title}</h2>
            <p className="mt-2 text-sm text-[#242824]/60">{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
