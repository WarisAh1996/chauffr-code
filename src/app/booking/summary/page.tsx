"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function RideSummaryPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  return (
    <div className="flex min-h-screen flex-col bg-white p-4">
      <h1 className="text-xl font-bold text-[#001C2E]">Ride Summary</h1>
      <p className="mt-2 text-slate-600">
        Booking ID: {bookingId ?? "—"}
      </p>
      <Link
        href="/"
        className="mt-6 text-[#086a7c] underline"
      >
        Back to Home
      </Link>
    </div>
  );
}
