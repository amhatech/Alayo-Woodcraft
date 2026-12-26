import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  email: z.string().email().max(150).optional().or(z.literal("")),
  project_type: z.string().trim().min(1).max(100).optional(),
  location: z.string().trim().max(200).optional(),
  budget: z.string().trim().max(100).optional(),
  preferred_contact: z.string().trim().max(30).optional(),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let input: unknown;
    if (contentType.includes("application/json")) input = await request.json();
    else {
      const form = await request.formData();
      input = Object.fromEntries(form.entries());
    }
    const parsed = schema.safeParse(input);
    if (!parsed.success) return NextResponse.json({ error: "Please check your details." }, { status: 400 });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) return NextResponse.json({ error: "Online submissions are not configured yet." }, { status: 503 });

    const supabase = await createSupabaseServer();
    const { error } = await supabase.rpc("submit_public_enquiry", {
      p_name: parsed.data.name,
      p_phone: parsed.data.phone,
      p_email: parsed.data.email || null,
      p_project_type: parsed.data.project_type ?? null,
      p_location: parsed.data.location ?? null,
      p_budget: parsed.data.budget ?? null,
      p_preferred_contact: parsed.data.preferred_contact ?? null,
      p_message: parsed.data.message,
      p_honeypot: parsed.data.website ?? null,
    });
    if (error) {
      if (error.code === "P0001") return NextResponse.json({ error: "Please wait a short time before sending another enquiry." }, { status: 429 });
      console.error("Could not save public enquiry:", error.message);
      return NextResponse.json({ error: "We could not save your enquiry. Please try WhatsApp." }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Enquiry request failed:", error);
    return NextResponse.json({ error: "We could not process your enquiry. Please try again." }, { status: 500 });
  }
}
