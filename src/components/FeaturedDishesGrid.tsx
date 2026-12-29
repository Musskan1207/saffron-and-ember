"use client";

import { useState } from "react";
import { MenuItemDTO } from "@/types/menu";
import { DishCard } from "./DishCard";
import { DishModal } from "./DishModal";

export function FeaturedDishesGrid({ dishes }: { dishes: MenuItemDTO[] }) {
  const [selected, setSelected] = useState<MenuItemDTO | null>(null);
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
        {dishes.map((dish) => (
          <DishCard key={dish.id} dish={dish} onSelect={setSelected} />
        ))}
      </div>
      <DishModal dish={selected} onClose={() => setSelected(null)} />
    </>
  );
}
