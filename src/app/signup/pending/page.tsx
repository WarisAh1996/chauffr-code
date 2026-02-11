"use client";

import { Clock } from "lucide-react";
import Link from "next/link";

export default function PendingPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#001C2E] md:bg-[#0A0A0A]">
      <div className="flex min-h-screen w-full max-w-[420px] flex-col overflow-hidden bg-[#001C2E] md:min-h-[852px] md:h-[852px] md:shadow-2xl md:shadow-black/50">
        <div className="mx-auto flex w-full flex-1 flex-col px-4">
          <h1 className="pt-[15vh] text-center text-2xl font-bold text-white">
            Chauffr
          </h1>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Clock
              className="mb-8 h-24 w-24 text-teal-400"
              strokeWidth={1.5}
              aria-hidden
            />
            <p className="mb-10 max-w-sm text-base leading-relaxed text-white/90">
              Request Received. We are currently whitelisting organizations. You
              will receive an email once your domain is approved.
            </p>
            <Link
              href="/signup"
              className="flex w-full max-w-sm items-center justify-center rounded-[14px] bg-teal-500 py-4 font-medium text-[#001C2E] transition-colors hover:bg-teal-400"
            >
              Back to Start
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
