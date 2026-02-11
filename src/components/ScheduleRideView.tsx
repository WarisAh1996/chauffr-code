"use client";

import { ArrowLeft, Calendar, ChevronDown, Clock, Loader2, Plane, Tag } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase";
import type { ServiceIconName } from "./ServiceIconSlot";
import { ScheduleServiceIcon } from "./ScheduleServiceIcon";

const SERVICES: { label: string; iconName: ServiceIconName; key: string }[] = [
  { label: "City Ride", iconName: "car", key: "city_ride" },
  { label: "Airport Pickup", iconName: "planeTakeoff", key: "airport_pickup" },
  { label: "Airport Drop-off", iconName: "planeLanding", key: "airport_dropoff" },
  { label: "By the Hour", iconName: "clock", key: "by_the_hour" },
];

const MAX_NOTES = 450;

/** FlyPick light-mode input styling: 14.4px radius, soft gray border, soft shadow */
const inputBase =
  "w-full rounded-[14.4px] border border-slate-200 bg-white px-4 py-3.5 text-[#001C2E] shadow-sm placeholder:text-slate-400 focus:border-[#086a7c] focus:outline-none focus:ring-2 focus:ring-[#086a7c]/20";

interface ScheduleRideViewProps {
  onBack: () => void;
  config?: Record<string, string>;
}

export function ScheduleRideView({ onBack, config = {} }: ScheduleRideViewProps) {
  const [selectedService, setSelectedService] = useState("city_ride");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [refCode, setRefCode] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [durationHours, setDurationHours] = useState(2);

  const showFlightNumber =
    selectedService === "airport_pickup" || selectedService === "airport_dropoff";
  const showDuration = selectedService === "by_the_hour";

  const clampDuration = (v: number) => Math.min(24, Math.max(2, v));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const notesCount = notes.length;

  const openDatePicker = () => {
    const el = dateInputRef.current;
    if (el) {
      if (typeof el.showPicker === "function") el.showPicker();
      else el.focus();
    }
  };
  const openTimePicker = () => {
    const el = timeInputRef.current;
    if (el) {
      if (typeof el.showPicker === "function") el.showPicker();
      else el.focus();
    }
  };

  const handleContinue = async () => {
    setSaveError(null);
    setSaving(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: inserted, error } = await supabase
        .from("ride_bookings")
        .insert({
          service_type: selectedService,
          pickup_date: date || null,
          pickup_time: time || null,
          flight_number: showFlightNumber ? flightNumber.trim() || null : null,
          duration_hours: showDuration ? durationHours : null,
          reference_code: refCode.trim() || null,
          additional_info: notes.trim() || null,
          user_id: user?.id ?? null,
        })
        .select("id")
        .single();
      if (error) throw error;
      if (inserted?.id) {
        router.push(`/booking/destination?bookingId=${inserted.id}`);
      } else {
        onBack();
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save booking");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <div className="mx-auto w-full max-w-md flex-1 px-4 pb-8 pt-6">
        {/* Header: back button and title text-base, same horizontal line */}
        <header className="flex min-h-14 items-center justify-between gap-4 pt-6 pb-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14.4px] border border-slate-200 bg-white shadow transition-opacity hover:opacity-90"
            aria-label="Back to home"
          >
            <ArrowLeft className="h-5 w-5 text-[#001C2E]" strokeWidth={2} />
          </button>
          <h2 className="flex-1 text-center text-base font-bold text-[#001C2E]">
            Schedule your ride
          </h2>
          <div className="w-10 shrink-0" aria-hidden />
        </header>

        {/* Service icons row — Figma vertical gap between nav and service row */}
        <motion.div
          initial={{ y: 80, opacity: 0.8 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-8 flex justify-between gap-1"
        >
          {SERVICES.map(({ label, iconName, key }) => (
            <ScheduleServiceIcon
              key={key}
              label={label}
              iconName={iconName}
              imageUrl={config[`icon_${key}`]}
              isActive={selectedService === key}
              onClick={() => setSelectedService(key)}
            />
          ))}
        </motion.div>

        {/* Booking form */}
        <motion.form
          initial={{ opacity: 0, y: 120 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-8 space-y-5"
        >
          {/* 1. Date */}
          <div>
            <label
              htmlFor="schedule-date"
              className="mb-1.5 block text-sm font-semibold text-[#001C2E]"
            >
              Date
            </label>
            <div
              className="relative cursor-pointer"
              onClick={openDatePicker}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && openDatePicker()}
              aria-label="Select date"
            >
              <input
                ref={dateInputRef}
                id="schedule-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`${inputBase} input-picker-clean cursor-pointer pr-12 [color-scheme:light]`}
                tabIndex={-1}
              />
              <Calendar
                className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                strokeWidth={2}
              />
            </div>
          </div>

          {/* 2. Pickup Time */}
          <div>
            <label
              htmlFor="schedule-time"
              className="mb-1.5 block text-sm font-semibold text-[#001C2E]"
            >
              Pickup Time
            </label>
            <div
              className="relative cursor-pointer"
              onClick={openTimePicker}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && openTimePicker()}
              aria-label="Select time"
            >
              <input
                ref={timeInputRef}
                id="schedule-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={`${inputBase} input-picker-clean cursor-pointer pr-12 [color-scheme:light]`}
                tabIndex={-1}
              />
              <Clock
                className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                strokeWidth={2}
              />
            </div>
          </div>

          {/* 3a. Duration — conditional, only for By the Hour */}
          {showDuration && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#001C2E]">
                Duration
              </label>
              {/* Dropdown & numeric input — horizontal flex */}
              <div className="mb-4 flex gap-3">
                <div className="relative flex-1">
                  <select
                    value={durationHours}
                    onChange={(e) => setDurationHours(clampDuration(Number(e.target.value)))}
                    className={`${inputBase} appearance-none pr-10`}
                  >
                    {Array.from({ length: 23 }, (_, i) => i + 2).map((h) => (
                      <option key={h} value={h}>
                        {h} hrs
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                    strokeWidth={2}
                  />
                </div>
                <div className="relative w-20 shrink-0">
                  <input
                    type="number"
                    min={2}
                    max={24}
                    value={durationHours}
                    onChange={(e) =>
                      setDurationHours(clampDuration(Number(e.target.value) || 2))
                    }
                    className={`${inputBase} pr-3 text-center`}
                  />
                </div>
              </div>
              {/* Range slider with tick marks */}
              <div className="mb-3">
                <input
                  type="range"
                  min={2}
                  max={24}
                  step={1}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="duration-slider w-full"
                />
                <div className="mt-1 flex justify-between px-0.5 text-[10px] text-slate-500">
                  {[2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24].map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </div>
              </div>
              {/* Info banner */}
              <div className="rounded-[14.4px] border border-[#7dd3d8]/50 bg-[#E0F2F1] px-4 py-3 text-sm text-[#001C2E]/90">
                You can select minimum 2 hrs and Maximum 24 hrs
              </div>
            </div>
          )}

          {/* 3b. Flight Number — conditional, only for Airport services */}
          {showFlightNumber && (
            <div>
              <label
                htmlFor="schedule-flight"
                className="mb-1.5 block text-sm font-semibold text-[#001C2E]"
              >
                Flight Number
              </label>
              <div className="relative">
                <input
                  id="schedule-flight"
                  type="text"
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value)}
                  placeholder="Enter your flight number"
                  className={`${inputBase} pr-12`}
                />
                <Plane
                  className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  strokeWidth={2}
                />
              </div>
            </div>
          )}

          {/* 4. Reference Code */}
          <div>
            <label
              htmlFor="schedule-ref"
              className="mb-1.5 block text-sm font-semibold text-[#001C2E]"
            >
              Reference code
            </label>
            <div className="relative">
              <input
                id="schedule-ref"
                type="text"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                placeholder="Reference code"
                className={`${inputBase} pr-12`}
              />
              <Tag
                className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                strokeWidth={2}
              />
            </div>
          </div>

          {/* 5. Additional Information */}
          <div>
            <label
              htmlFor="schedule-notes"
              className="mb-1.5 block text-sm font-semibold text-[#001C2E]"
            >
              Additional Information
            </label>
            <textarea
              id="schedule-notes"
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value.slice(0, MAX_NOTES))
              }
              placeholder="Notes for the chauffeur (optional)."
              rows={4}
              className={`${inputBase} resize-none pr-4`}
            />
            <p className="mt-1 text-right text-sm text-slate-400">
              {notesCount}/{MAX_NOTES}
            </p>
          </div>

          {saveError && (
            <p className="text-sm text-red-600">{saveError}</p>
          )}

          {/* Continue button — saves to ride_bookings */}
          <button
            type="button"
            onClick={handleContinue}
            disabled={saving}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-[14.4px] border border-white/10 bg-gradient-to-r from-[#01446B] to-[#001C2E] py-4 font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Saving…
              </>
            ) : (
              "Continue"
            )}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
