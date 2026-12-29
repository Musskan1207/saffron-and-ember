"use client";

import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQty, removeItem, subtotalCents } =
    useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#221D1A]/45 backdrop-blur-[2px]"
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        aria-label="Your order bag"
        className="relative w-full max-w-md bg-[#FBF7F2] h-full flex flex-col shadow-2xl border-l border-[#E8DED1]"
      >
        <div className="px-6 py-5 border-b border-[#E8DED1] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
              Your Feast Bag
            </h2>
            <p className="text-xs text-[#766A62]">
              Prepared fresh over white oak embers
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
            className="w-9 h-9 rounded-full bg-[#F5EFE6] hover:bg-[#E8DED1] flex items-center justify-center text-[#221D1A] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F4E2DC] text-[#B84A32] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="font-serif text-2xl text-[#221D1A] mb-1">
                Your bag is empty
              </p>
              <p className="text-sm text-[#766A62] max-w-xs mb-6">
                Explore wood-fired small plates, saffron biryanis, and blistered
                hearth flatbreads.
              </p>
              <Link
                href="/menu"
                onClick={() => setDrawerOpen(false)}
                className="px-6 py-3 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium hover:bg-[#963824] transition-colors shadow-ember"
              >
                Browse the Menu
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.menuItemId}
                className="flex gap-3.5 bg-[#FFFCF8] p-3 rounded-2xl border border-[#E8DED1]"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F5EFE6]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-medium text-sm text-[#221D1A] leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeItem(item.menuItemId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#766A62] hover:text-[#B84A32] transition-colors p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {item.notes && (
                    <p className="text-xs text-[#766A62] mt-0.5 truncate">
                      Note: {item.notes}
                    </p>
                  )}
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#E8DED1] bg-[#FBF7F2]">
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuItemId, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center text-[#4E4540] hover:text-[#B84A32] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold text-[#221D1A]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.menuItemId, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center text-[#4E4540] hover:text-[#B84A32] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-semibold text-sm text-[#221D1A]">
                      {formatPrice(item.priceCents * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E8DED1] bg-[#FFFCF8] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#4E4540]">Subtotal</span>
              <span className="font-semibold text-lg text-[#221D1A]">
                {formatPrice(subtotalCents)}
              </span>
            </div>
            <p className="text-xs text-[#766A62]">
              Taxes, tip, and promo codes (try <span className="font-semibold text-[#B84A32]">EMBER10</span>) calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/menu"
                onClick={() => setDrawerOpen(false)}
                className="py-3 px-4 rounded-full border border-[#D4C6B5] text-center text-sm font-medium text-[#221D1A] hover:bg-[#F5EFE6] transition-colors"
              >
                Add More
              </Link>
              <Link
                href="/order"
                onClick={() => setDrawerOpen(false)}
                className="py-3 px-4 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium hover:bg-[#963824] transition-colors flex items-center justify-center gap-1.5 shadow-ember"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
