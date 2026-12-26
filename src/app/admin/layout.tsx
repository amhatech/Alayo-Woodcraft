import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { createSupabaseServer } from "@/lib/supabase/server";
import { AdminNav } from "@/components/admin-nav";

export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const headerStore = await headers();
  if (["/admin/login", "/admin/reset-password"].includes(headerStore.get("x-alayo-admin-path") ?? "")) return children;

  let supabase;
  try {
    supabase = await createSupabaseServer();
  } catch {
    redirect("/admin/login?error=configuration");
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile || !["admin", "staff"].includes(profile.role)) redirect("/admin/login?error=unauthorized");

  return (
    <div className="-mt-[78px] pt-[78px]">
      <div className="flex h-[78px] items-center justify-between border-b border-[#173F32]/10 bg-[#F8F6F0] px-5 lg:hidden">
        <Logo />
        <AdminNav />
      </div>
      <div className="mx-auto grid min-h-[calc(100vh-78px)] max-w-[1240px] lg:grid-cols-[220px_1fr]">
        <aside className="hidden border-r border-[#173F32]/10 bg-white p-5 lg:block">
          <Logo />
          <nav className="mt-8 flex flex-col gap-1 text-sm">
            <Link className="px-3 py-3 font-bold" href="/admin">Dashboard</Link>
            <Link className="px-3 py-3" href="/admin/projects">Projects</Link>
            <Link className="px-3 py-3" href="/admin/services">Services</Link>
            <Link className="px-3 py-3" href="/admin/quotations">Quotations</Link>
            <Link className="px-3 py-3" href="/admin/materials">Materials &amp; Prices</Link>
            <Link className="px-3 py-3" href="/admin/customers">Customers</Link>
            <Link className="px-3 py-3" href="/admin/enquiries">Enquiries</Link>
            <Link className="px-3 py-3" href="/admin/invoices">Invoices</Link>
            <Link className="px-3 py-3" href="/admin/settings">Settings</Link>
            <form action="/api/auth/logout" method="post" className="mt-4">
              <button type="submit" className="w-full px-3 py-3 text-left text-sm font-bold text-[#795238]">Sign out</button>
            </form>
          </nav>
        </aside>
        <main className="min-w-0 px-5 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
