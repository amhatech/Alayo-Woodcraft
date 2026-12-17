import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mt-[78px] pt-[78px]">
      <div className="mx-auto grid min-h-[calc(100vh-78px)] max-w-[1240px] lg:grid-cols-[220px_1fr]">
        <aside className="hidden border-r border-[#173F32]/10 bg-white p-5 lg:block">
          <Logo />
          <nav className="mt-8 flex flex-col gap-1 text-sm">
            <Link className="px-3 py-3 font-bold" href="/admin">Dashboard</Link>
            <Link className="px-3 py-3" href="/admin/projects">Projects</Link>
            <Link className="px-3 py-3" href="/admin/services">Services</Link>
            <Link className="px-3 py-3" href="/admin/quotations">Quotations</Link>
            <Link className="px-3 py-3" href="/admin/customers">Customers</Link>
            <Link className="px-3 py-3" href="/admin/enquiries">Enquiries</Link>
            <Link className="px-3 py-3" href="/admin/settings">Settings</Link>
          </nav>
        </aside>
        <main className="min-w-0 px-5 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
