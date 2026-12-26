import { createSupabaseServer } from "@/lib/supabase/server";

export type BusinessSettings = {
  business_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string | null;
  address: string | null;
  location: string | null;
  operating_hours: string | null;
  about_description: string | null;
  mission: string | null;
  vision: string | null;
  quotation_terms: string | null;
  logo_url: string | null;
  signature_url: string | null;
};

export async function getBusinessSettings(): Promise<BusinessSettings | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.from("public_business_settings").select("*").maybeSingle();
  if (error) {
    console.error("Could not load public business settings:", error.message);
    throw new Error("Public business settings are temporarily unavailable.");
  }
  return data as BusinessSettings | null;
}

export async function getPublicServices() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return [];
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from("services")
    .select("id,title,description,category,photograph_url,specifications,sort_order")
    .eq("active", true)
    .order("sort_order");
  if (error) {
    console.error("Could not load public services:", error.message);
    throw new Error("Public services are temporarily unavailable.");
  }
  return data ?? [];
}

export async function getPublicProjects(featuredOnly = false) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return [];
  const supabase = await createSupabaseServer();
  let query = supabase
    .from("projects")
    .select("id,title,slug,category,description,location,completed_at,featured,project_images(id,image_url,alt_text,sort_order)")
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (featuredOnly) query = query.eq("featured", true);
  const { data, error } = await query;
  if (error) {
    console.error("Could not load public projects:", error.message);
    throw new Error("Public projects are temporarily unavailable.");
  }
  return data ?? [];
}
