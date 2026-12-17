import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";

export const metadata: Metadata = { title: "Contact", description: "Contact Alayo Woodcraft for carpentry, structural woodwork and custom furniture enquiries." };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <p className="section-label">Contact Alayo Woodcraft</p><h1 className="section-title mt-4">Let’s discuss your project</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-[.65fr_1.35fr]">
        <aside className="bg-[#173F32] p-8 text-white">
          <div className="space-y-6">
            <a href="tel:+2348141734044" className="flex gap-4"><Phone/><span><b className="block text-sm">Phone / WhatsApp</b><small className="text-white/70">081 4173 4044</small></span></a>
            <div className="flex gap-4"><Mail/><span><b className="block text-sm">Email</b><small className="text-white/70">Add in business settings</small></span></div>
            <div className="flex gap-4"><MapPin/><span><b className="block text-sm">Address</b><small className="text-white/70">Add in business settings</small></span></div>
          </div>
        </aside>
        <form className="grid gap-5 bg-white p-6 sm:grid-cols-2 sm:p-8" action="/api/enquiries" method="post">
          <label><span className="field-label">Customer name</span><input className="field" name="name" required /></label>
          <label><span className="field-label">Phone number</span><input className="field" name="phone" required /></label>
          <label><span className="field-label">Email (optional)</span><input className="field" type="email" name="email" /></label>
          <label><span className="field-label">Enquiry type</span><select className="field" name="project_type"><option>Roofing &amp; structural woodwork</option><option>General woodwork</option><option>Custom furniture</option><option>Repair or renovation</option></select></label>
          <label className="sm:col-span-2"><span className="field-label">Project description</span><textarea className="field min-h-32" name="message" required /></label>
          <button className="button button-primary sm:col-span-2" type="submit">Send enquiry</button>
        </form>
      </div>
    </div>
  );
}
