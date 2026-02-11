"use client";

import { createClient } from "@/lib/supabase";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const isValidEmail = EMAIL_REGEX.test(email.trim());
  const canContinue = isValidEmail && !loading;

  const handleContinue = async () => {
    if (!canContinue) return;
    const domain = (email.split("@")[1] ?? "").toLowerCase().trim();
    console.log("Checking domain:", domain);

    setLoading(true);
    try {
      const supabase = createClient();
      
      // Check if domain is provisioned in the admin portal
      const { data, error } = await supabase
        .from("provisioned_domains")
        .select("domain");

      if (error) {
        alert(`Supabase error: ${error.message}`);
        setLoading(false);
        return;
      }

      const normalizedRows = (Array.isArray(data) ? data : []).map((row) =>
        (row.domain ?? "").toLowerCase().trim()
      );
      const isProvisioned = normalizedRows.includes(domain);

      if (!isProvisioned) {
        // Domain not provisioned - redirect to pending
        router.push("/signup/pending");
        setLoading(false);
        return;
      }

      // Domain is provisioned - proceed with OTP
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: true },
      });
      if (otpError) {
        alert(`OTP error: ${otpError.message}`);
        setLoading(false);
        return;
      }
      router.push("/signup/verify?email=" + encodeURIComponent(email.trim()));
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white">
      {/* App container: mobile frame with white bg, subtle shadow on desktop */}
      <div className="flex min-h-screen w-full max-w-[420px] flex-col overflow-hidden border border-slate-200/60 bg-white shadow-sm md:min-h-[852px] md:h-[852px] md:shadow-lg">
        <div className="mx-auto flex w-full flex-1 flex-col px-4">
          {/* Chauffr logo – top 15% of screen */}
          <h1 className="pt-[15vh] text-center text-2xl font-bold text-[#001C2E]">
            Chauffr
          </h1>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleContinue();
            }}
            className="flex flex-1 flex-col pb-8 pt-6"
          >
            {/* Heading with breathing room */}
            <h2 className="mb-2 text-2xl font-bold text-[#001C2E]">Welcome</h2>
            <p className="mb-10 text-sm text-[#001C2E]/80">
              Enter your work or personal email to begin.
            </p>

            {/* Input: white bg, slate border, matches service icons radius */}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="h-14 w-full rounded-[14.4px] border border-slate-200 bg-white px-4 text-[#001C2E] placeholder:text-slate-400 focus:border-[#086a7c] focus:outline-none focus:ring-2 focus:ring-[#086a7c]/20"
              autoComplete="email"
            />

            {/* Spacer pushes button to middle-bottom for thumb reach */}
            <div className="flex-1" />

            {/* Continue button: gradient, white border, white text */}
            <button
              type="button"
              onClick={handleContinue}
              disabled={!canContinue}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-[14.4px] border border-white/10 bg-gradient-to-r from-[#01446B] to-[#001C2E] py-4 font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Checking…
              </>
            ) : (
              "Continue"
            )}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}
