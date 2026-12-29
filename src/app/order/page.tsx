"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  Store,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { RESTAURANT_INFO } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { MenuItemDTO } from "@/types/menu";

interface PlacedOrder {
  id: string;
  code: string;
  fulfillmentType: string;
  scheduledTime: string;
  totalCents: number;
  status: string;
}

export default function OrderPage() {
  const { items, subtotalCents, updateQty, removeItem, addItem, clearCart } =
    useCart();
  const { user, refreshUser } = useAuth();

  const [quickItems, setQuickItems] = useState<MenuItemDTO[]>([]);
  const [fulfillmentType, setFulfillmentType] = useState<"PICKUP" | "DELIVERY">(
    "PICKUP"
  );
  const [scheduledTime, setScheduledTime] = useState("ASAP");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [tipPercent, setTipPercent] = useState(15);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((v) => v || user.name);
      setCustomerEmail((v) => v || user.email);
      setCustomerPhone((v) => v || user.phone || "");
      setDeliveryAddress((v) => v || user.address || "");
    }
  }, [user]);

  useEffect(() => {
    fetch("/api/menu?signature=true")
      .then((r) => r.json())
      .then((d) => setQuickItems((d.items || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  const promoObj = appliedPromo ? RESTAURANT_INFO.promoCodes[appliedPromo] : null;
  const promoValid =
    promoObj && (!promoObj.minCents || subtotalCents >= promoObj.minCents);
  const discountCents = promoValid
    ? Math.round((subtotalCents * promoObj.percent) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, subtotalCents - discountCents);
  const deliveryFeeCents =
    fulfillmentType === "DELIVERY" &&
    subtotalCents > 0 &&
    subtotalCents < RESTAURANT_INFO.freeDeliveryThresholdCents
      ? RESTAURANT_INFO.deliveryFeeCents
      : 0;
  const taxCents = Math.round(discountedSubtotal * RESTAURANT_INFO.taxRate);
  const tipCents = Math.round((discountedSubtotal * tipPercent) / 100);
  const totalCents =
    discountedSubtotal + deliveryFeeCents + taxCents + tipCents;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const def = RESTAURANT_INFO.promoCodes[code];
    if (!def) {
      setPromoFeedback("Code not recognized. Try EMBER10 or SAFFRON15.");
      setAppliedPromo(null);
      return;
    }
    if (def.minCents && subtotalCents < def.minCents) {
      setPromoFeedback(
        `${code} requires a subtotal of at least ${formatPrice(def.minCents)}.`
      );
      setAppliedPromo(null);
      return;
    }
    setAppliedPromo(code);
    setPromoFeedback(`Applied ${code}: ${def.label}!`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setError("Add at least one dish to your bag first.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          fulfillmentType,
          scheduledTime,
          deliveryAddress: fulfillmentType === "DELIVERY" ? deliveryAddress : undefined,
          specialNotes,
          promoCode: promoValid ? appliedPromo : undefined,
          tipPercent,
          items: items.map((i) => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity,
            notes: i.notes,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to place order.");
        return;
      }
      clearCart();
      setPlacedOrder(data.order);
      if (user) refreshUser();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 md:py-20">
        <div className="bg-[#FFFCF8] rounded-[32px] border border-[#E8DED1] shadow-warm-lg p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#E6EEE8] text-[#4A6650] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
              Order Confirmed
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
              Your feast is heading to the hearth!
            </h1>
            <p className="text-[#4E4540] text-sm">
              Order number:{" "}
              <span className="font-mono font-bold text-[#221D1A] bg-[#F5EFE6] px-2.5 py-1 rounded-lg">
                {placedOrder.code}
              </span>
            </p>
          </div>
          <div className="bg-[#FBF7F2] rounded-2xl border border-[#E8DED1] p-5 grid grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-[#766A62]">Method</p>
              <p className="font-semibold text-[#221D1A]">
                {placedOrder.fulfillmentType === "DELIVERY" ? "Delivery" : "Pickup"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#766A62]">Ready</p>
              <p className="font-semibold text-[#221D1A]">
                {placedOrder.scheduledTime === "ASAP"
                  ? "25–35 min"
                  : placedOrder.scheduledTime}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#766A62]">Total</p>
              <p className="font-semibold text-[#221D1A]">
                {formatPrice(placedOrder.totalCents)}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              href={`/orders?code=${placedOrder.code}`}
              className="px-7 py-3 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] font-medium text-sm transition-colors shadow-ember"
            >
              Track Order Live
            </Link>
            <Link
              href="/menu"
              className="px-7 py-3 rounded-full border border-[#D4C6B5] hover:bg-[#F5EFE6] text-[#221D1A] font-medium text-sm transition-colors"
            >
              Back to Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-8">
      <header className="space-y-2 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
          Online Ordering
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
          Bring the warmth of the hearth home.
        </h1>
      </header>

      {items.length === 0 ? (
        <div className="space-y-10">
          <div className="bg-[#FFFCF8] rounded-[32px] border border-[#E8DED1] shadow-warm p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#F4E2DC] text-[#B84A32] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-3xl text-[#221D1A]">
              Your bag is waiting to be filled
            </h2>
            <p className="text-sm text-[#766A62] max-w-md mx-auto">
              Add signature wood-fired favorites below or explore the full menu.
            </p>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium hover:bg-[#963824] shadow-ember"
            >
              Browse Full Menu <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {quickItems.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-serif text-2xl font-semibold text-[#221D1A]">
                Popular Quick Adds
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {quickItems.map((dish) => (
                  <div
                    key={dish.id}
                    className="bg-[#FFFCF8] rounded-[24px] overflow-hidden border border-[#E8DED1] shadow-warm flex flex-col"
                  >
                    <img
                      src={dish.imageUrl}
                      alt={dish.name}
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl font-semibold text-[#221D1A] leading-tight">
                          {dish.name}
                        </p>
                        <p className="text-sm font-medium text-[#766A62] mt-1">
                          {formatPrice(dish.priceCents)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addItem({
                            menuItemId: dish.id,
                            name: dish.name,
                            priceCents: dish.priceCents,
                            imageUrl: dish.imageUrl,
                          })
                        }
                        className="w-full py-2 rounded-full bg-[#221D1A] hover:bg-[#B84A32] text-[#FBF7F2] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        + Add to Bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Checkout Form */}
          <div className="lg:col-span-7 space-y-6">
            {error && (
              <div className="rounded-2xl bg-[#F6E4E4] border border-[#E5BDBD] text-[#8C2B2B] px-4 py-3 text-sm font-medium">
                {error}
              </div>
            )}

            {/* Fulfillment Toggle */}
            <div className="bg-[#FFFCF8] rounded-[28px] p-6 border border-[#E8DED1] shadow-warm space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
                1. Fulfillment
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFulfillmentType("PICKUP")}
                  className={`p-4 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                    fulfillmentType === "PICKUP"
                      ? "bg-[#F4E2DC] border-[#B84A32] text-[#221D1A]"
                      : "bg-[#FBF7F2] border-[#E8DED1] text-[#4E4540]"
                  }`}
                >
                  <Store className="w-5 h-5 text-[#B84A32]" />
                  <div className="text-left">
                    <p className="font-semibold text-sm">Pickup</p>
                    <p className="text-xs text-[#766A62]">25–35 min · Free</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentType("DELIVERY")}
                  className={`p-4 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                    fulfillmentType === "DELIVERY"
                      ? "bg-[#F4E2DC] border-[#B84A32] text-[#221D1A]"
                      : "bg-[#FBF7F2] border-[#E8DED1] text-[#4E4540]"
                  }`}
                >
                  <Truck className="w-5 h-5 text-[#B84A32]" />
                  <div className="text-left">
                    <p className="font-semibold text-sm">Delivery</p>
                    <p className="text-xs text-[#766A62]">
                      40–55 min · Free over $65
                    </p>
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="sched-time"
                    className="text-xs font-semibold uppercase tracking-wider text-[#766A62]"
                  >
                    When
                  </label>
                  <select
                    id="sched-time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A]"
                  >
                    <option value="ASAP">ASAP (25–35 min)</option>
                    <option value="18:00">Today, 6:00 PM</option>
                    <option value="18:30">Today, 6:30 PM</option>
                    <option value="19:00">Today, 7:00 PM</option>
                    <option value="19:30">Today, 7:30 PM</option>
                    <option value="20:00">Today, 8:00 PM</option>
                  </select>
                </div>

                {fulfillmentType === "DELIVERY" && (
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="del-addr"
                      className="text-xs font-semibold uppercase tracking-wider text-[#766A62]"
                    >
                      Delivery Address
                    </label>
                    <input
                      id="del-addr"
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street address, apartment, city"
                      className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-[#FFFCF8] rounded-[28px] p-6 border border-[#E8DED1] shadow-warm space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
                2. Contact Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
                    Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="(503) 555-0123"
                    className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm text-[#221D1A]"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
                    Order / Drop-off Notes
                  </label>
                  <textarea
                    rows={2}
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Utensils, extra chutneys, gate code..."
                    className="w-full rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 py-2.5 text-sm text-[#221D1A]"
                  />
                </div>
              </div>
              <p className="text-xs text-[#766A62] bg-[#F5EFE6] rounded-xl px-3.5 py-2.5">
                Local preview mode: no real card is charged. Payment is simulated
                so you can test the full ordering and live tracking workflow.
              </p>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5 bg-[#FFFCF8] rounded-[28px] p-6 border border-[#E8DED1] shadow-warm-lg space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
                Order Summary
              </h2>
              <Link
                href="/menu"
                className="text-xs font-semibold text-[#B84A32] hover:underline"
              >
                + Add dishes
              </Link>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.menuItemId}
                  className="flex items-center gap-3 pb-3 border-b border-[#F0E8DC] last:border-b-0"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#F5EFE6]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#221D1A] truncate">
                      {item.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuItemId, item.quantity - 1)}
                        className="w-6 h-6 rounded-full border border-[#E8DED1] flex items-center justify-center text-[#4E4540] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-semibold w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuItemId, item.quantity + 1)}
                        className="w-6 h-6 rounded-full border border-[#E8DED1] flex items-center justify-center text-[#4E4540] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-semibold text-[#221D1A]">
                      {formatPrice(item.priceCents * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.menuItemId)}
                      className="text-[#766A62] hover:text-[#B84A32] cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5 ml-auto" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div className="space-y-2 pt-2 border-t border-[#E8DED1]">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-[#766A62] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (EMBER10)"
                    className="w-full h-10 pl-9 pr-3 rounded-full bg-[#FBF7F2] border border-[#E8DED1] text-xs uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 rounded-full bg-[#221D1A] text-[#FBF7F2] text-xs font-semibold hover:bg-[#3A322D] cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p
                  className={`text-xs ${
                    promoValid ? "text-[#4A6650]" : "text-[#B84A32]"
                  }`}
                >
                  {promoFeedback}
                </p>
              )}
            </div>

            {/* Tip */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
                Kitchen Team Tip
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[0, 10, 15, 20].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setTipPercent(pct)}
                    className={`py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      tipPercent === pct
                        ? "bg-[#B84A32] text-[#FBF7F2] border-[#B84A32]"
                        : "bg-[#FBF7F2] text-[#4E4540] border-[#E8DED1]"
                    }`}
                  >
                    {pct === 0 ? "None" : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm pt-3 border-t border-[#E8DED1]">
              <div className="flex justify-between text-[#4E4540]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalCents)}</span>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between text-[#4A6650] font-medium">
                  <span>Promo ({appliedPromo})</span>
                  <span>-{formatPrice(discountCents)}</span>
                </div>
              )}
              {fulfillmentType === "DELIVERY" && (
                <div className="flex justify-between text-[#4E4540]">
                  <span>Delivery fee</span>
                  <span>
                    {deliveryFeeCents === 0 ? "Free" : formatPrice(deliveryFeeCents)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4E4540]">
                <span>Estimated tax</span>
                <span>{formatPrice(taxCents)}</span>
              </div>
              <div className="flex justify-between text-[#4E4540]">
                <span>Tip ({tipPercent}%)</span>
                <span>{formatPrice(tipCents)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E8DED1] font-serif text-2xl font-semibold text-[#221D1A]">
                <span>Total</span>
                <span>{formatPrice(totalCents)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-13 rounded-full bg-[#B84A32] hover:bg-[#963824] disabled:opacity-60 text-[#FBF7F2] font-semibold text-base transition-all shadow-ember cursor-pointer"
            >
              {submitting
                ? "Sending to kitchen…"
                : `Place Order · ${formatPrice(totalCents)}`}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
