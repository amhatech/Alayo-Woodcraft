import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getBusinessSettings } from "@/lib/site-data";
import { Reveal } from "@/components/reveal";
import { EnquiryForm } from "@/components/enquiry-form";

export const instant = false;

export const metadata: Metadata = { title: "Contact", description: "Contact Alayo Woodcraft for carpentry, structural woodwork and custom furniture enquiries." };

export default async function ContactPage() {
  const settings = await getBusinessSettings();
  const phone = settings?.phone ?? "08141734044";
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <Reveal><p className="section-label">Contact Alayo Woodcraft</p><h1 className="section-title mt-4">Let’s discuss your project</h1></Reveal>
      <div className="mt-10 grid gap-8 lg:grid-cols-[.65fr_1.35fr]">
        <Reveal><aside className="h-full bg-[#173F32] p-8 text-white">
          <div className="space-y-6">
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex gap-4"><Phone/><span><b className="block text-sm">Phone / WhatsApp</b><small className="text-white/70">{phone}</small></span></a>
            {settings?.email && <a href={`mailto:${settings.email}`} className="flex gap-4"><Mail/><span><b className="block text-sm">Email</b><small className="text-white/70">{settings.email}</small></span></a>}
            {settings?.address && <div className="flex gap-4"><MapPin/><span><b className="block text-sm">Address</b><small className="text-white/70">{settings.address}</small></span></div>}
          </div>
        </aside></Reveal>
        <Reveal delay={0.06}><EnquiryForm className="grid gap-5 bg-white p-6 sm:grid-cols-2 sm:p-8" /></Reveal>
      </div>
    </div>
  );
}
