import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Could not sign out administrator:", error.message);
      return NextResponse.json({ error: "Could not safely end the session. Please retry." }, { status: 500 });
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  } catch (error) {
    console.error("Administrator logout failed:", error);
    return NextResponse.json({ error: "Could not safely end the session. Please retry." }, { status: 503 });
  }
}
