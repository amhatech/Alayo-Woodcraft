"use client";

import { useState } from "react";

export function EnquiryForm({ className = "" }: { className?: string }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage("");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "We couldn't send your enquiry. Please try again.");
      form.reset();
      setMessage("Thanks. Your enquiry has been sent successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We couldn't send your enquiry. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className={className}>
      <label><span className="field-label">Customer name</span><input className="field" name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
      <label><span className="field-label">Phone number</span><input className="field" name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={30} required /></label>
      <label><span className="field-label">Email (optional)</span><input className="field" type="email" name="email" autoComplete="email" maxLength={150} /></label>
      <label><span className="field-label">Enquiry type</span><select className="field" name="project_type"><option>Roofing &amp; structural woodwork</option><option>General woodwork</option><option>Custom furniture</option><option>Repair or renovation</option></select></label>
      <label className="sm:col-span-2"><span className="field-label">Project description</span><textarea className="field min-h-32" name="message" minLength={10} maxLength={3000} required /></label>
      <label className="sr-only" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {message && <p role="status" aria-live="polite" className="sm:col-span-2 border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
      <button className="button button-primary sm:col-span-2" type="submit" disabled={sending}>{sending ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}