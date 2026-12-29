"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Check,
  Search,
  ShoppingBag,
  Users,
  MapPin,
  Clock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { StatusBadge } from "./StatusBadge";
import { ORDER_STATUS_STEPS } from "@/lib/constants";
import { formatDateTime, formatPrice, formatShortDate, formatTimeSlot } from "@/lib/format";

interface ReservationDTO {
  id: string;
  code: string;
  guestName: string;
  guestEmail: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seatingArea: string;
  occasion: string | null;
  specialNotes: string | null;
  status: string;
}

interface OrderDTO {
  id: string;
  code: string;
  customerName: string;
  customerEmail: string;
  fulfillmentType: string;
  scheduledTime: string;
  deliveryAddress: string | null;
  totalCents: number;
  status: string;
  createdAt: string;
  items: {
    id: string;
    name: string;
    quantity: number;
    priceCents: number;
  }[];
}

export function BookingsAndOrdersView({
  defaultTab = "bookings",
}: {
  defaultTab?: "bookings" | "orders";
}) {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const { user, loading: authLoading } = useAuth();

  const [tab, setTab] = useState<"bookings" | "orders">(defaultTab);
  const [lookupInput, setLookupInput] = useState(initialCode);
  const [reservations, setReservations] = useState<ReservationDTO[]>([]);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchData = useCallback(
    async (overrideLookup?: string) => {
      const q = (overrideLookup ?? lookupInput).trim();
      setLoading(true);
      setMessage(null);
      try {
        let queryString = "";
        if (q) {
          if (q.includes("@")) {
            queryString = `?email=${encodeURIComponent(q.toLowerCase())}`;
          } else {
            queryString = `?code=${encodeURIComponent(q.toUpperCase())}`;
          }
        }
        const [resR, resO] = await Promise.all([
          fetch(`/api/reservations${queryString}`, { cache: "no-store" }),
          fetch(`/api/orders${queryString}`, { cache: "no-store" }),
        ]);
        if (resR.ok) {
          const dr = await resR.json();
          setReservations(dr.reservations || []);
        }
        if (resO.ok) {
          const doData = await resO.json();
          setOrders(doData.orders || []);
        }
        if (q && !q.includes("@")) {
          if (q.toUpperCase().startsWith("ORD-")) setTab("orders");
          if (q.toUpperCase().startsWith("SE-")) setTab("bookings");
        }
      } catch {
        setMessage("Could not load bookings right now.");
      } finally {
        setLoading(false);
      }
    },
    [lookupInput]
  );

  useEffect(() => {
    if (authLoading) return;
    if (initialCode) {
      fetchData(initialCode);
    } else if (user) {
      fetchData("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, initialCode]);

  const handleCancelReservation = async (r: ReservationDTO) => {
    const res = await fetch(`/api/reservations/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED", code: r.code }),
    });
    if (res.ok) {
      setReservations((prev) =>
        prev.map((item) =>
          item.id === r.id ? { ...item, status: "CANCELLED" } : item
        )
      );
      setMessage(`Reservation ${r.code} has been cancelled.`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
            Guest Portal
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
            {tab === "bookings" ? "My Reservations" : "My Orders"}
          </h1>
          <p className="text-sm text-[#766A62]">
            {user
              ? `Showing history for ${user.email}. Look up any other booking by code below.`
              : "Enter your confirmation code (e.g. SE-4821KP or ORD-7742SE) or email address."}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="inline-flex p-1.5 rounded-full bg-[#F5EFE6] border border-[#E8DED1] self-start">
          <button
            type="button"
            onClick={() => setTab("bookings")}
            className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              tab === "bookings"
                ? "bg-[#221D1A] text-[#FBF7F2]"
                : "text-[#4E4540] hover:text-[#221D1A]"
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Reservations ({reservations.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              tab === "orders"
                ? "bg-[#221D1A] text-[#FBF7F2]"
                : "text-[#4E4540] hover:text-[#221D1A]"
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Orders ({orders.length})
          </button>
        </div>
      </header>

      {/* Lookup Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchData(lookupInput);
        }}
        className="flex flex-col sm:flex-row gap-3 bg-[#FFFCF8] p-3.5 rounded-[24px] border border-[#E8DED1] shadow-warm"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#766A62] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={lookupInput}
            onChange={(e) => setLookupInput(e.target.value)}
            placeholder="Search by code (SE-4821KP, ORD-7742SE) or email..."
            className="w-full h-11 pl-11 pr-4 rounded-full bg-[#FBF7F2] border border-[#E8DED1] text-sm text-[#221D1A]"
          />
        </div>
        <button
          type="submit"
          className="h-11 px-7 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] text-sm font-semibold transition-colors cursor-pointer"
        >
          Look Up
        </button>
      </form>

      {message && (
        <div className="rounded-2xl bg-[#E6EEE8] border border-[#BDD3C2] text-[#35543C] px-4 py-3 text-sm font-medium">
          {message}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-[#766A62] text-sm">
          Loading your activity…
        </div>
      ) : tab === "bookings" ? (
        reservations.length === 0 ? (
          <div className="bg-[#FFFCF8] rounded-[28px] border border-[#E8DED1] p-12 text-center space-y-4">
            <CalendarDays className="w-10 h-10 text-[#B84A32] mx-auto opacity-80" />
            <h2 className="font-serif text-3xl text-[#221D1A]">
              No reservations found
            </h2>
            <p className="text-sm text-[#766A62] max-w-md mx-auto">
              {user
                ? "You haven't booked a table yet. Reserve a cozy evening by the hearth."
                : "Sign in on your Profile page to see all bookings, or look up a confirmation code above."}
            </p>
            <div className="flex justify-center gap-3 pt-1">
              <Link
                href="/reserve"
                className="px-6 py-2.5 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium shadow-ember"
              >
                Reserve a Table
              </Link>
              {!user && (
                <Link
                  href="/profile"
                  className="px-6 py-2.5 rounded-full border border-[#D4C6B5] text-[#221D1A] text-sm font-medium"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((r) => (
              <div
                key={r.id}
                className="bg-[#FFFCF8] rounded-[28px] p-6 border border-[#E8DED1] shadow-warm flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold bg-[#F5EFE6] text-[#221D1A] px-2.5 py-1 rounded-lg">
                      {r.code}
                    </span>
                    <StatusBadge status={r.status} />
                    {r.occasion && (
                      <span className="text-xs text-[#766A62]">· {r.occasion}</span>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#221D1A]">
                    {formatShortDate(r.date)} at {formatTimeSlot(r.timeSlot)}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-[#4E4540]">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#B84A32]" />
                      {r.partySize} {r.partySize === 1 ? "Guest" : "Guests"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#B84A32]" />
                      {r.seatingArea}
                    </span>
                  </div>
                  {r.specialNotes && (
                    <p className="text-xs text-[#766A62] italic">
                      Note: {r.specialNotes}
                    </p>
                  )}
                </div>

                {r.status === "CONFIRMED" && (
                  <button
                    type="button"
                    onClick={() => handleCancelReservation(r)}
                    className="self-start sm:self-center px-5 py-2.5 rounded-full border border-[#E5BDBD] text-[#8C2B2B] hover:bg-[#F6E4E4] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      ) : orders.length === 0 ? (
        <div className="bg-[#FFFCF8] rounded-[28px] border border-[#E8DED1] p-12 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-[#B84A32] mx-auto opacity-80" />
          <h2 className="font-serif text-3xl text-[#221D1A]">No orders found</h2>
          <p className="text-sm text-[#766A62] max-w-md mx-auto">
            Ready to taste wood-fired saffron biryani at home? Build your bag
            from our seasonal menu.
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <Link
              href="/menu"
              className="px-6 py-2.5 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium shadow-ember"
            >
              Order Now
            </Link>
            <Link
              href="/order"
              className="px-6 py-2.5 rounded-full border border-[#D4C6B5] text-[#221D1A] text-sm font-medium"
            >
              Go to Checkout
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const stepIndex = ORDER_STATUS_STEPS.findIndex(
              (s) => s.key === order.status
            );
            return (
              <div
                key={order.id}
                className="bg-[#FFFCF8] rounded-[28px] p-6 border border-[#E8DED1] shadow-warm space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold bg-[#F5EFE6] text-[#221D1A] px-2.5 py-1 rounded-lg">
                        {order.code}
                      </span>
                      <StatusBadge status={order.status} />
                      <span className="text-xs text-[#766A62] font-medium">
                        {order.fulfillmentType === "DELIVERY"
                          ? "Delivery"
                          : "Pickup"}
                      </span>
                    </div>
                    <p className="text-xs text-[#766A62] flex items-center gap-1.5 pt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      Placed {formatDateTime(order.createdAt)} ·{" "}
                      {order.scheduledTime === "ASAP"
                        ? "ASAP"
                        : `Scheduled ${order.scheduledTime}`}
                    </p>
                  </div>
                  <p className="font-serif text-2xl font-semibold text-[#221D1A]">
                    {formatPrice(order.totalCents)}
                  </p>
                </div>

                {/* Live Progress Tracker */}
                {order.status !== "CANCELLED" && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {ORDER_STATUS_STEPS.map((st, idx) => {
                      const done = idx <= stepIndex;
                      return (
                        <div key={st.key} className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                done
                                  ? "bg-[#B84A32] text-[#FBF7F2]"
                                  : "bg-[#F0E8DC] text-[#A89A8B]"
                              }`}
                            >
                              {done ? <Check className="w-3 h-3" /> : idx + 1}
                            </div>
                            <div
                              className={`h-1 flex-1 rounded-full ${
                                done ? "bg-[#B84A32]" : "bg-[#E8DED1]"
                              }`}
                            />
                          </div>
                          <p
                            className={`text-[11px] font-semibold leading-tight ${
                              done ? "text-[#221D1A]" : "text-[#A89A8B]"
                            }`}
                          >
                            {st.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="bg-[#FBF7F2] rounded-2xl p-4 border border-[#F0E8DC] space-y-1.5">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-sm text-[#4E4540]"
                    >
                      <span>
                        <strong className="text-[#221D1A]">
                          {item.quantity}×
                        </strong>{" "}
                        {item.name}
                      </span>
                      <span className="font-medium">
                        {formatPrice(item.priceCents * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {order.deliveryAddress && (
                    <p className="text-xs text-[#766A62] pt-2 border-t border-[#E8DED1]">
                      Delivering to: {order.deliveryAddress}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
