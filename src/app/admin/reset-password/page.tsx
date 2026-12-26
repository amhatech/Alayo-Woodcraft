"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { createSupabaseBrowser } from "@/lib/supabase/browser";

export default function ResetAdminPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    async function initialize() {
      try {
        const supabase = createSupabaseBrowser();
        const { data } = supabase.auth.onAuthStateChange((event, session) => {
          if (active && event === "PASSWORD_RECOVERY" && session) setReady(true);
        });
        unsubscribe = () => data.subscription.unsubscribe();
        const { data: sessionData, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error) setMessage(error.message);
        else if (sessionData.session) setReady(true);
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : "Password reset is unavailable.");
      }
    }
    void initialize();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 8) { setMessage("Choose a password with at least 8 characters."); return; }
    if (password !== confirmation) { setMessage("The passwords do not match."); return; }
    setBusy(true);
    setMessage("");
    try {
      const { error } = await createSupabaseBrowser().auth.updateUser({ password });
      if (error) throw error;
      router.replace("/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update your password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="-mt-[78px] flex min-h-[calc(100vh-78px)] items-center justify-center bg-[#F8F6F0] px-5">
      <div className="w-full max-w-md border border-[#173F32]/10 bg-white p-7 shadow-sm sm:p-9">
        <Logo />
        <h1 className="mt-8 font-serif text-3xl font-bold text-[#173F32]">Reset password</h1>
        <p className="mt-3 text-sm leading-6 text-[#242824]/65">Use the secure link sent to your administrator email, then choose a new password.</p>
        {ready ? (
          <form onSubmit={submit} className="mt-7 space-y-5">
            <label className="block"><span className="field-label">New password</span><input className="field" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <label className="block"><span className="field-label">Confirm new password</span><input className="field" type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
            {message && <p role="alert" className="border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message}</p>}
            <button type="submit" className="button button-primary w-full" disabled={busy}>{busy ? "Updating..." : "Update password"}</button>
          </form>
        ) : (
          <p role="status" className="mt-6 border-l-2 border-[#795238] bg-[#F8F6F0] px-4 py-3 text-sm">{message || "Waiting for a valid password-reset link..."}</p>
        )}
      </div>
    </div>
  );
}
