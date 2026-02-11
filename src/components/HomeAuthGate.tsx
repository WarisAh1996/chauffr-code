"use client";

import { createClient } from "@/lib/supabase";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function HomeAuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push("/signup");
        return;
      }

      // Check if user's email domain is provisioned
      const userEmail = session.user?.email;
      if (userEmail) {
        const domain = (userEmail.split("@")[1] ?? "").toLowerCase().trim();
        
        // Check if domain is provisioned in the admin portal
        const { data, error } = await supabase
          .from("provisioned_domains")
          .select("domain");

        if (error) {
          console.error("Error checking provisioned domains:", error);
          // On error, allow access but log the issue
          setChecking(false);
          return;
        }

        const normalizedRows = (Array.isArray(data) ? data : []).map((row) =>
          (row.domain ?? "").toLowerCase().trim()
        );
        const isProvisioned = normalizedRows.includes(domain);

        if (!isProvisioned) {
          // User is authenticated but domain not provisioned - sign out and redirect
          await supabase.auth.signOut();
          router.push("/signup/pending");
          return;
        }
      } else {
        // No email in session - redirect to signup
        await supabase.auth.signOut();
        router.push("/signup");
        return;
      }

      setChecking(false);
    };
    checkSession();
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#086a7c] border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
