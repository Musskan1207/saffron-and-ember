"use client";

import { useState } from "react";
import { X, Plus, Minus, Flame, Leaf, Clock, AlertCircle } from "lucide-react";
import { MenuItemDTO } from "@/types/menu";
import { formatPrice, spiceLabel } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface DishModalProps {
  dish: MenuItemDTO | null;
  onClose: () => void;
}

export function DishModal({ dish, onClose }: DishModalProps) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  if (!dish) return null;

  const handleAdd = () => {
    addItem(
      {
        menuItemId: dish.id,
        name: dish.name,
        priceCents: dish.priceCents,
        imageUrl: dish.imageUrl,
        notes: notes.trim() || undefined,
      },
      qty
    );
    setQty(1);
    setNotes("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dish.name}
    >
      <div
        className="absolute inset-0 bg-[#221D1A]/55 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full sm:max-w-xl bg-[#FBF7F2] rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl border border-[#E8DED1] max-h-[92vh] flex flex-col">
        <div className="relative aspect-[16/10] bg-[#F5EFE6] shrink-0">
          <img
            src={dish.imageUrl}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FBF7F2]/90 backdrop-blur-sm text-[#221D1A] flex items-center justify-center hover:bg-[#FBF7F2] transition-colors shadow cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              {dish.category && (
                <p className="text-xs uppercase tracking-[0.18em] text-[#B84A32] font-semibold mb-1">
                  {dish.category.name}
                </p>
              )}
              <h2 className="font-serif text-3xl font-semibold text-[#221D1A] leading-tight">
                {dish.name}
              </h2>
            </div>
            <span className="font-serif text-2xl font-semibold text-[#221D1A] shrink-0">
              {formatPrice(dish.priceCents)}
            </span>
          </div>

          <p className="text-[#4E4540] leading-relaxed text-[15px]">
            {dish.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {dish.isVegan && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E6EEE8] text-[#35543C] text-xs font-medium">
                <Leaf className="w-3.5 h-3.5" /> Vegan
              </span>
            )}
            {!dish.isVegan && dish.isVegetarian && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E6EEE8] text-[#35543C] text-xs font-medium">
                <Leaf className="w-3.5 h-3.5" /> Vegetarian
              </span>
            )}
            {dish.isGlutenFree && (
              <span className="px-3 py-1 rounded-full bg-[#F5EFE6] text-[#4E4540] text-xs font-medium">
                Gluten-Free
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F4E2DC] text-[#963824] text-xs font-medium">
              <Flame className="w-3.5 h-3.5" /> {spiceLabel(dish.spiceLevel)}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F5EFE6] text-[#4E4540] text-xs font-medium">
              <Clock className="w-3.5 h-3.5" /> {dish.prepTimeMins} min
            </span>
            {dish.calories && (
              <span className="px-3 py-1 rounded-full bg-[#F5EFE6] text-[#4E4540] text-xs font-medium">
                {dish.calories} cal
              </span>
            )}
          </div>

          {dish.allergens && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-[#F5EFE6] text-xs text-[#4E4540]">
              <AlertCircle className="w-4 h-4 text-[#B84A32] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold">Allergens:</strong>{" "}
                {dish.allergens}
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="dish-notes"
              className="block text-xs font-semibold uppercase tracking-wider text-[#766A62] mb-1.5"
            >
              Special Kitchen Instructions
            </label>
            <textarea
              id="dish-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., extra mild, sauce on the side, no cilantro..."
              className="w-full rounded-2xl border border-[#E8DED1] bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#221D1A] placeholder:text-[#A89A8B] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
            />
          </div>
        </div>

        <div className="p-5 border-t border-[#E8DED1] bg-[#FFFCF8] flex items-center gap-4">
          <div className="inline-flex items-center rounded-full border border-[#D4C6B5] bg-[#FBF7F2]">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-10 h-11 flex items-center justify-center text-[#4E4540] hover:text-[#B84A32] cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-semibold text-[#221D1A]">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(20, q + 1))}
              className="w-10 h-11 flex items-center justify-center text-[#4E4540] hover:text-[#B84A32] cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 h-11 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] font-medium text-sm transition-colors shadow-ember cursor-pointer"
          >
            Add to Order · {formatPrice(dish.priceCents * qty)}
          </button>
        </div>
      </div>
    </div>
  );
}
