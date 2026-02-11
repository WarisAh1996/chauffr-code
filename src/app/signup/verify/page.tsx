"use client";

import { createClient } from "@/lib/supabase";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";

const OTP_LENGTH = 6;

export default function VerifyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [exiting, setExiting] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const verifyOtp = useCallback(
    async (otpCode: string) => {
      if (!email || otpCode.length !== OTP_LENGTH) return;
      setError(null);
      setVerifying(true);
      try {
        const supabase = createClient();
        
        // Verify environment variables are loaded
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          setError("Configuration error: Supabase credentials missing. Please check your environment variables.");
          setVerifying(false);
          return;
        }

        const { data, error: verifyError } = await supabase.auth.verifyOtp({
          email,
          token: otpCode,
          type: "email",
        });
        
        if (verifyError) {
          console.error("OTP verification error:", verifyError);
          // Show more specific error messages
          if (verifyError.message.includes("network") || verifyError.message.includes("fetch")) {
            setError("Network error: Please check your internet connection and try again.");
          } else if (verifyError.message.includes("expired") || verifyError.message.includes("invalid")) {
            setError("Invalid or expired code. Please try again.");
          } else {
            setError(`Verification failed: ${verifyError.message}`);
          }
          setVerifying(false);
          return;
        }
        
        // Success - verify session was created
        if (data?.session) {
          setExiting(true);
        } else {
          setError("Verification succeeded but session was not created. Please try again.");
          setVerifying(false);
        }
      } catch (err) {
        console.error("OTP verification exception:", err);
        const errorMessage = err instanceof Error ? err.message : String(err);
        if (errorMessage.includes("fetch") || errorMessage.includes("network")) {
          setError("Network error: Please check your internet connection and try again.");
        } else {
          setError(`Error: ${errorMessage}`);
        }
        setVerifying(false);
      }
    },
    [email, router]
  );

  const handleChange = useCallback(
    (index: number, value: string) => {
      setError(null);
      if (value.length > 1) {
        // Paste: take first 6 digits
        const pasted = value.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
        setDigits((prev) => {
          const next = [...prev];
          pasted.forEach((d, i) => {
            if (index + i < OTP_LENGTH) next[index + i] = d;
          });
          return next;
        });
        const focusIndex = Math.min(index + pasted.length, OTP_LENGTH - 1);
        setTimeout(() => inputRefs.current[focusIndex]?.focus(), 0);
        if (pasted.length === OTP_LENGTH) {
          setTimeout(() => verifyOtp(pasted.join("")), 0);
        }
        return;
      }

      const char = value.replace(/\D/g, "");
      if (char === "") {
        // Backspace
        setDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
        if (index > 0) inputRefs.current[index - 1]?.focus();
        return;
      }

      setDigits((prev) => {
        const next = [...prev];
        next[index] = char;
        return next;
      });
      if (index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      } else {
        const fullCode =
          digits.slice(0, index).join("") + char;
        if (fullCode.length === OTP_LENGTH) {
          setTimeout(() => verifyOtp(fullCode), 0);
        }
      }
    },
    [digits, verifyOtp]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && digits[index] === "" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    },
    [digits]
  );

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length === OTP_LENGTH) {
      verifyOtp(code);
    }
  };

  const code = digits.join("");
  const canVerify = code.length === OTP_LENGTH && !verifying;

  const handleExitComplete = useCallback(() => {
    router.push("/");
  }, [router]);

  const inputBase =
    "w-full aspect-square rounded-[14.4px] border border-slate-200 bg-white text-center text-lg font-medium text-[#001C2E] focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20";

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white">
      <motion.div
        className="flex min-h-screen w-full max-w-[420px] flex-col overflow-hidden border border-slate-200/60 bg-white shadow-sm md:min-h-[852px] md:h-[852px] md:shadow-lg"
        initial={false}
        animate={
          exiting
            ? { opacity: 0, scale: 1.02 }
            : { opacity: 1, scale: 1 }
        }
        transition={{ duration: 0.3, ease: "easeOut" }}
        onAnimationComplete={() => {
          if (exiting) handleExitComplete();
        }}
      >
        <div className="mx-auto flex w-full flex-1 flex-col px-4">
          <h1 className="pt-[15vh] text-center text-2xl font-bold text-[#001C2E]">
            Chauffr
          </h1>

          <form
            onSubmit={handleVerify}
            className="flex flex-1 flex-col pb-8 pt-6"
          >
            <h2 className="mb-2 text-2xl font-bold text-[#001C2E]">
              Verify your email
            </h2>
            <p className="mb-10 text-sm text-[#001C2E]/80">
              Enter the 6-digit code sent to your work email.
            </p>

            <div className="mb-4 grid grid-cols-6 gap-2">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  value={d}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className={inputBase}
                  aria-label={`Digit ${i + 1}`}
                />
              ))}
            </div>
            {error && (
              <p className="mb-6 text-center text-sm font-medium text-red-600">
                {error}
              </p>
            )}

            <div className="flex-1" />

            <button
              type="submit"
              disabled={!canVerify}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-[14.4px] border border-white/10 bg-gradient-to-r from-[#01446B] to-[#001C2E] py-4 font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Verifying…
                </>
              ) : (
                "Verify"
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
