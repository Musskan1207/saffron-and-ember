"use client";

import { Plus, Flame, Leaf } from "lucide-react";
import { MenuItemDTO } from "@/types/menu";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface DishCardProps {
  dish: MenuItemDTO;
  onSelect?: (dish: MenuItemDTO) => void;
}

export function DishCard({ dish, onSelect }: DishCardProps) {
  const { addItem } = useCart();

  return (
    <article
      className="group bg-[#FFFCF8] rounded-[24px] overflow-hidden border border-[#E8DED1] shadow-warm hover:shadow-warm-lg transition-all duration-300 flex flex-col cursor-pointer"
      onClick={() => onSelect?.(dish)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F5EFE6]">
        <img
          src={dish.imageUrl}
          alt={dish.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {dish.isSignature && (
            <span className="px-2.5 py-1 rounded-full bg-[#221D1A]/85 backdrop-blur-sm text-[#FBF7F2] text-[11px] font-medium tracking-wide">
              Signature
            </span>
          )}
          {dish.isVegan ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4A6650]/90 backdrop-blur-sm text-[#FBF7F2] text-[11px] font-medium">
              <Leaf className="w-3 h-3" /> Vegan
            </span>
          ) : dish.isVegetarian ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4A6650]/90 backdrop-blur-sm text-[#FBF7F2] text-[11px] font-medium">
              <Leaf className="w-3 h-3" /> Veg
            </span>
          ) : null}
        </div>
        {dish.spiceLevel >= 2 && (
          <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-[#B84A32]/90 backdrop-blur-sm text-[#FBF7F2] text-[11px] font-medium flex items-center gap-0.5">
            {Array.from({ length: Math.min(3, dish.spiceLevel) }).map((_, idx) => (
              <Flame key={idx} className="w-3 h-3 fill-current" />
            ))}
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-serif text-[23px] font-semibold leading-tight text-[#221D1A] group-hover:text-[#B84A32] transition-colors">
            {dish.name}
          </h3>
          <span className="font-semibold text-base text-[#221D1A] shrink-0 pt-0.5">
            {formatPrice(dish.priceCents)}
          </span>
        </div>

        <p className="text-sm text-[#766A62] leading-relaxed line-clamp-2 mb-4 flex-1">
          {dish.description}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-[#F0E8DC]">
          <div className="flex items-center gap-2 text-xs text-[#766A62]">
            {dish.isGlutenFree && (
              <span className="px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[#4E4540] font-medium">
                GF
              </span>
            )}
            <span>{dish.prepTimeMins} min</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addItem({
                menuItemId: dish.id,
                name: dish.name,
                priceCents: dish.priceCents,
                imageUrl: dish.imageUrl,
              });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] text-xs font-semibold transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
