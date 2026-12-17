"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export default function QuotationPage() {
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/enquiries", { method: "POST", body: form });
    setSubmitting(false);
    if (response.ok) setSuccess(true);
  }

  if (success) return (
    <div className="mx-auto max-w-[680px] px-5 py-20 text-center">
      <CheckCircle2 className="mx-auto text-[#173F32]" size={52}/>
      <h1 className="mt-5 font-serif text-4xl font-bold text-[#173F32]">Request received</h1>
      <p className="mt-4 leading-7 text-[#242824]/70">Your project details have been submitted. Continue directly with our team on WhatsApp.</p>
      <a className="button button-primary mt-7" href="https://wa.me/2348141734044?text=Hello%20Alayo%20Woodcraft%2C%20I%20have%20submitted%20a%20quotation%20request." target="_blank" rel="noreferrer">Continue on WhatsApp</a>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <p className="section-label">Request a quotation</p><h1 className="section-title mt-4 max-w-3xl">Tell us about your project</h1>
      <form onSubmit={submit} className="mt-10 grid gap-5 rounded-sm bg-white p-6 sm:grid-cols-2 sm:p-8">
        <label><span className="field-label">Customer name *</span><input className="field" name="name" required/></label>
        <label><span className="field-label">Phone number *</span><input className="field" name="phone" required/></label>
        <label><span className="field-label">Email</span><input className="field" type="email" name="email"/></label>
        <label><span className="field-label">Project type *</span><select className="field" name="project_type" required><option value="">Select a service</option><option>Structural carpentry / roofing</option><option>Doors and windows</option><option>Staircases and railings</option><option>Ceilings and partitions</option><option>Kitchen cabinets</option><option>Wardrobes and closets</option><option>Custom furniture</option><option>Repair or renovation</option></select></label>
        <label><span className="field-label">Project location</span><input className="field" name="location"/></label>
        <label><span className="field-label">Budget range (optional)</span><input className="field" name="budget" placeholder="e.g. ₦500,000 – ₦1,000,000"/></label>
        <label className="sm:col-span-2"><span className="field-label">Project description *</span><textarea className="field min-h-36" name="message" required/></label>
        <label className="sm:col-span-2"><span className="field-label">Preferred contact method</span><select className="field" name="preferred_contact"><option>WhatsApp</option><option>Phone call</option><option>Email</option></select></label>
        <button className="button button-primary sm:col-span-2" type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit quotation request"}</button>
      </form>
    </div>
  );
}
