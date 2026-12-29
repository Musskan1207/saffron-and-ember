"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import { OCCASIONS, RESTAURANT_INFO, SEATING_AREAS } from "@/lib/constants";
import { formatShortDate, formatTimeSlot, getTodayISO } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";

interface SlotStatus {
  time: string;
  remaining: number;
  available: boolean;
}

interface CreatedReservation {
  id: string;
  code: string;
  guestName: string;
  guestEmail: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seatingArea: string;
  occasion: string | null;
}

export default function ReservePage() {
  const { user } = useAuth();
  const [date, setDate] = useState(getTodayISO());
  const [partySize, setPartySize] = useState(2);
  const [timeSlot, setTimeSlot] = useState("19:00");
  const [seatingArea, setSeatingArea] = useState("Main Dining");
  const [occasion, setOccasion] = useState("Casual Dinner");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");

  const [slots, setSlots] = useState<SlotStatus[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<CreatedReservation | null>(null);

  useEffect(() => {
    if (user) {
      setGuestName((v) => v || user.name);
      setGuestEmail((v) => v || user.email);
      setGuestPhone((v) => v || user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadAvailability() {
      setLoadingSlots(true);
      try {
        const res = await fetch(
          `/api/reservations/availability?date=${date}&partySize=${partySize}`,
          { cache: "no-store" }
        );
        if (res.ok && active) {
          const data = await res.json();
          setSlots(data.slots || []);
          const currentOk = (data.slots || []).find(
            (s: SlotStatus) => s.time === timeSlot && s.available
          );
          if (!currentOk) {
            const firstOpen = (data.slots || []).find((s: SlotStatus) => s.available);
            if (firstOpen) setTimeSlot(firstOpen.time);
          }
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadAvailability();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, partySize]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          guestEmail,
          guestPhone,
          date,
          timeSlot,
          partySize,
          seatingArea,
          occasion,
          specialNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete your reservation.");
        return;
      }
      setConfirmed(data.reservation);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 md:py-20">
        <div className="bg-[#FFFCF8] rounded-[32px] border border-[#E8DED1] shadow-warm-lg p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#E6EEE8] text-[#4A6650] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
              Table Reserved
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
              We&apos;ll save your seat by the fire, {confirmed.guestName.split(" ")[0]}.
            </h1>
            <p className="text-[#4E4540] text-sm">
              Confirmation code:{" "}
              <span className="font-mono font-bold text-[#221D1A] bg-[#F5EFE6] px-2.5 py-1 rounded-lg">
                {confirmed.code}
              </span>
            </p>
          </div>

          <div className="bg-[#FBF7F2] rounded-2xl border border-[#E8DED1] p-5 grid grid-cols-2 gap-4 text-left text-sm">
            <div>
              <p className="text-xs text-[#766A62]">Date</p>
              <p className="font-semibold text-[#221D1A]">
                {formatShortDate(confirmed.date)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#766A62]">Time</p>
              <p className="font-semibold text-[#221D1A]">
                {formatTimeSlot(confirmed.timeSlot)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#766A62]">Guests</p>
              <p className="font-semibold text-[#221D1A]">
                {confirmed.partySize} {confirmed.partySize === 1 ? "Guest" : "Guests"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#766A62]">Seating</p>
              <p className="font-semibold text-[#221D1A]">
                {confirmed.seatingArea}
              </p>
            </div>
          </div>

          <p className="text-xs text-[#766A62]">
            {RESTAURANT_INFO.address} · Need to change plans? Manage your
            booking anytime in My Bookings.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              href={`/my-bookings?code=${confirmed.code}`}
              className="px-7 py-3 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] font-medium text-sm transition-colors shadow-ember"
            >
              View in My Bookings
            </Link>
            <Link
              href="/menu"
              className="px-7 py-3 rounded-full border border-[#D4C6B5] hover:bg-[#F5EFE6] text-[#221D1A] font-medium text-sm transition-colors"
            >
              Preview the Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Info Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
              Table Reservations
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A] leading-tight">
              Gather around the glowing hearth.
            </h1>
            <p className="text-[#4E4540] leading-relaxed">
              Live availability synced directly with our host stand. For parties
              larger than 10 or private celebrations, reach us at{" "}
              <span className="font-medium text-[#221D1A]">
                {RESTAURANT_INFO.phone}
              </span>
              .
            </p>
          </div>

          <div className="rounded-[28px] overflow-hidden border border-[#E8DED1] shadow-warm aspect-[4/3] bg-[#E8DED1] hidden lg:block">
            <img
              src="/images/hearth-dining.jpg"
              alt="Candlelit dining room at Saffron & Ember"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="bg-[#FFFCF8] rounded-[24px] p-5 border border-[#E8DED1] space-y-3 text-sm">
            <p className="flex items-start gap-2.5 text-[#4E4540]">
              <MapPin className="w-4 h-4 text-[#B84A32] shrink-0 mt-0.5" />
              <span>{RESTAURANT_INFO.address}</span>
            </p>
            <p className="flex items-start gap-2.5 text-[#4E4540]">
              <Flame className="w-4 h-4 text-[#D48C29] shrink-0 mt-0.5" />
              <span>
                The Chef&apos;s Hearth Counter offers front-row views of our
                clay tandoor and live oak grilling.
              </span>
            </p>
            <p className="flex items-start gap-2.5 text-[#4E4540]">
              <Sparkles className="w-4 h-4 text-[#4A6650] shrink-0 mt-0.5" />
              <span>Free cancellation up to 2 hours before seating.</span>
            </p>
          </div>
        </div>

        {/* Right Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[#FFFCF8] rounded-[32px] p-6 sm:p-9 border border-[#E8DED1] shadow-warm-lg space-y-7"
        >
          {error && (
            <div className="rounded-2xl bg-[#F6E4E4] border border-[#E5BDBD] text-[#8C2B2B] px-4 py-3 text-sm font-medium">
              {error}
            </div>
          )}

          {/* Step 1: Party Size & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label
                htmlFor="party-size"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#766A62]"
              >
                <Users className="w-3.5 h-3.5 text-[#B84A32]" /> Party Size
              </label>
              <select
                id="party-size"
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="w-full h-12 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm font-medium text-[#221D1A] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="res-date"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#766A62]"
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#B84A32]" /> Date
              </label>
              <input
                id="res-date"
                type="date"
                min={getTodayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full h-12 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm font-medium text-[#221D1A] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
              />
            </div>
          </div>

          {/* Step 2: Time Slot */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#766A62]">
                <Clock className="w-3.5 h-3.5 text-[#B84A32]" /> Choose a Time
              </span>
              {loadingSlots && (
                <span className="text-xs text-[#766A62]">Checking live seats…</span>
              )}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {slots.map((slot) => {
                const selected = slot.time === timeSlot;
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => setTimeSlot(slot.time)}
                    className={`py-2.5 px-2 rounded-2xl text-xs font-semibold transition-all border ${
                      !slot.available
                        ? "bg-[#F5EFE6] text-[#B5A89C] border-[#E8DED1] line-through cursor-not-allowed"
                        : selected
                          ? "bg-[#B84A32] text-[#FBF7F2] border-[#B84A32] shadow-ember cursor-pointer"
                          : "bg-[#FBF7F2] text-[#221D1A] border-[#E8DED1] hover:border-[#B84A32] cursor-pointer"
                    }`}
                  >
                    {formatTimeSlot(slot.time)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Seating Area */}
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#766A62]">
              Seating Preference
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SEATING_AREAS.map((area) => {
                const active = seatingArea === area.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => setSeatingArea(area.id)}
                    className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      active
                        ? "bg-[#F4E2DC] border-[#B84A32] ring-1 ring-[#B84A32]/30"
                        : "bg-[#FBF7F2] border-[#E8DED1] hover:border-[#D4C6B5]"
                    }`}
                  >
                    <p className="font-semibold text-sm text-[#221D1A]">
                      {area.label}
                    </p>
                    <p className="text-xs text-[#766A62] mt-0.5">{area.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Guest Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8DED1]">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="guest-name"
                className="text-xs font-semibold uppercase tracking-wider text-[#766A62]"
              >
                Full Name
              </label>
              <input
                id="guest-name"
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your name"
                className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="guest-email"
                className="text-xs font-semibold uppercase tracking-wider text-[#766A62]"
              >
                Email
              </label>
              <input
                id="guest-email"
                type="email"
                required
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="guest-phone"
                className="text-xs font-semibold uppercase tracking-wider text-[#766A62]"
              >
                Phone
              </label>
              <input
                id="guest-phone"
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="(503) 555-0123"
                className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="occasion"
                className="text-xs font-semibold uppercase tracking-wider text-[#766A62]"
              >
                Occasion (Optional)
              </label>
              <select
                id="occasion"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
              >
                {OCCASIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="special-notes"
                className="text-xs font-semibold uppercase tracking-wider text-[#766A62]"
              >
                Dietary Notes or Special Requests
              </label>
              <textarea
                id="special-notes"
                rows={2}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="Allergies, high chair, celebration notes..."
                className="w-full rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 py-2.5 text-sm text-[#221D1A] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-13 rounded-full bg-[#B84A32] hover:bg-[#963824] disabled:opacity-60 text-[#FBF7F2] font-semibold text-base transition-all shadow-ember cursor-pointer"
          >
            {submitting
              ? "Confirming your table…"
              : `Confirm Table · ${partySize} ${partySize === 1 ? "Guest" : "Guests"} at ${formatTimeSlot(timeSlot)}`}
          </button>
        </form>
      </div>
    </div>
  );
}
