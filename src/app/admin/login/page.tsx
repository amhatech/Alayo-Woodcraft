"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

export default function AdminLoginPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(
    searchParams.get("error") === "configuration"
      ? "Supabase is not configured. Set the public environment variables before signing in."
      : searchParams.get("error") === "unauthorized"
        ? "This account is not authorised for administration."
        : ""
  );

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push("/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    if (!email) {
      setMessage("Enter your administrator email first.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowser();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (error) throw error;
      setMessage("Password reset instructions have been sent to your email.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send reset instructions.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="-mt-[78px] flex min-h-[calc(100vh-78px)] items-center justify-center bg-[#F8F6F0] px-5">
      <div className="w-full max-w-md border border-[#173F32]/10 bg-white p-7 shadow-sm sm:p-9">
        <Logo />
        <h1 className="mt-8 font-serif text-3xl font-bold text-[#173F32]">Administrator login</h1>
        <form className="mt-7 space-y-5" onSubmit={signIn}>
          <label>
            <span className="field-label">Email address</span>
            <input className="field" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            <span className="field-label">Password</span>
            <input className="field" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {message && <p role="alert" className="border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
          <button className="button button-primary w-full" type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
          <button type="button" className="w-full text-center text-sm font-bold text-[#795238]" onClick={resetPassword} disabled={loading}>
            Forgot password?
          </button>
        </form>
      </div>
    </div>
  );
}
