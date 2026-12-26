"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

const empty = { business_name: "ALAYO WOODCRAFT", tagline: "Quality Woodwork. Stronger Structures. Lasting Impressions.", phone: "08141734044", whatsapp: "2348141734044", email: "", address: "", location: "", operating_hours: "", about_description: "", mission: "", vision: "", payment_details: "", quotation_terms: "", validity_days: 14 };
type SettingsForm = typeof empty & {
  logo_url?: string | null;
  signature_url?: string | null;
  [key: string]: string | number | null | undefined;
};

export function SettingsManager() {
  const [form, setForm] = useState<SettingsForm>(empty);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const supabase = createSupabaseBrowser();
        const { data, error } = await supabase.from("business_settings").select("*").eq("id", 1).maybeSingle();
        if (error) throw error;
        if (data) setForm({ ...empty, ...data, validity_days: data.validity_days ?? 14 });
      } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load settings."); }
    })();
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    try {
      const supabase = createSupabaseBrowser();
      const payload: SettingsForm & { id: number } = { ...form, id: 1 };
      for (const key of ["email","address","location","operating_hours","about_description","mission","vision","payment_details","quotation_terms"]) if (!payload[key]) payload[key] = null;
      const oldLogoUrl = form.logo_url;
      const oldSignaturePath = form.signature_url;
      for (const [file, bucket, field] of [[logoFile, "alayo-brand", "logo_url"], [signatureFile, "alayo-settings", "signature_url"]] as const) {
        if (file) {
          if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error("Logo and signature files must be JPG, PNG or WebP up to 5 MB.");
          const path = `${field}-${Date.now()}.${file.name.split(".").pop()?.toLowerCase() ?? "png"}`;
          const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
          if (error) throw error;
          payload[field] = bucket === "alayo-brand"
            ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
            : path;
        }
      }
      const { error } = await supabase.from("business_settings").upsert(payload);
      if (error) throw error;
      const oldLogoPath = oldLogoUrl?.split("/alayo-brand/")[1];
      if (logoFile && oldLogoPath) {
        const { error: removeError } = await supabase.storage.from("alayo-brand").remove([oldLogoPath]);
        if (removeError) throw removeError;
      }
      if (signatureFile && oldSignaturePath) {
        const { error: removeError } = await supabase.storage.from("alayo-settings").remove([oldSignaturePath]);
        if (removeError) throw removeError;
      }
      setMessage("Business settings saved.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save settings."); }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Business Settings</h1>
      <form onSubmit={submit} className="mt-7 grid gap-5 bg-white p-6 sm:grid-cols-2">
        {[
          ["business_name","Business name","text"],["phone","Phone number","text"],["whatsapp","WhatsApp number","text"],["email","Email","email"],["address","Physical address","text"],["location","Location","text"],["operating_hours","Operating hours","text"],["tagline","Tagline","text"],
        ].map(([key,label,type]) => <label key={key} className={key === "tagline" ? "sm:col-span-2" : ""}><span className="field-label">{label}</span><input className="field" type={type} value={form[key] == null ? "" : String(form[key])} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></label>)}
        <label className="sm:col-span-2"><span className="field-label">Business description</span><textarea className="field min-h-28" value={form.about_description ?? ""} onChange={(e) => setForm({ ...form, about_description: e.target.value })} /></label>
        <label><span className="field-label">Mission</span><textarea className="field min-h-28" value={form.mission ?? ""} onChange={(e) => setForm({ ...form, mission: e.target.value })} /></label>
        <label><span className="field-label">Vision</span><textarea className="field min-h-28" value={form.vision ?? ""} onChange={(e) => setForm({ ...form, vision: e.target.value })} /></label>
        <label className="sm:col-span-2"><span className="field-label">Payment details for quotations (optional)</span><textarea className="field min-h-24" value={form.payment_details ?? ""} onChange={(e) => setForm({ ...form, payment_details: e.target.value })} placeholder="Add only payment instructions you want customers to see." /></label>
        <label className="sm:col-span-2"><span className="field-label">Terms and conditions</span><textarea className="field min-h-28" value={form.quotation_terms ?? ""} onChange={(e) => setForm({ ...form, quotation_terms: e.target.value })} /></label>
        <label><span className="field-label">Quotation validity (days)</span><input className="field" type="number" min="1" value={form.validity_days ?? 14} onChange={(e) => setForm({ ...form, validity_days: Number(e.target.value) })} /></label>
        <label><span className="field-label">Logo</span><input className="field" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)} /></label>
        <label className="sm:col-span-2"><span className="field-label">Company authorised signatory signature (optional)</span><input className="field" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setSignatureFile(e.target.files?.[0] ?? null)} /><span className="mt-2 block text-xs leading-5 text-[#242824]/65">This is the business representative&apos;s signature shown on quotation PDFs. It is not the customer&apos;s acceptance signature. Use a clear JPG, PNG or WebP image, up to 5 MB.</span></label>
        {message && <p className="sm:col-span-2 border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
        <button className="button button-primary sm:col-span-2" type="submit">Save settings</button>
      </form>
    </div>
  );
}
