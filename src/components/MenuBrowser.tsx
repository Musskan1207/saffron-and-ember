"use client";

import { useMemo, useState } from "react";
import { Search, Flame, Leaf, SlidersHorizontal, X } from "lucide-react";
import { MenuCategoryDTO, MenuItemDTO } from "@/types/menu";
import { DishCard } from "./DishCard";
import { DishModal } from "./DishModal";

interface MenuBrowserProps {
  categories: MenuCategoryDTO[];
  initialItems: MenuItemDTO[];
}

const DIET_FILTERS = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "gf", label: "Gluten-Free" },
  { id: "spicy", label: "Spicy" },
];

export function MenuBrowser({ categories, initialItems }: MenuBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeDiets, setActiveDiets] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [selectedDish, setSelectedDish] = useState<MenuItemDTO | null>(null);

  const toggleDiet = (id: string) => {
    setActiveDiets((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((item) => {
      if (selectedCategory !== "all" && item.category?.slug !== selectedCategory) {
        return false;
      }
      if (activeDiets.includes("vegetarian") && !item.isVegetarian) return false;
      if (activeDiets.includes("vegan") && !item.isVegan) return false;
      if (activeDiets.includes("gf") && !item.isGlutenFree) return false;
      if (activeDiets.includes("spicy") && item.spiceLevel < 2) return false;
      if (q) {
        const hay = `${item.name} ${item.description} ${item.category?.name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialItems, selectedCategory, activeDiets, query]);

  const grouped = useMemo(() => {
    if (selectedCategory !== "all") {
      const cat = categories.find((c) => c.slug === selectedCategory);
      return cat ? [{ category: cat, items: filteredItems }] : [];
    }
    return categories
      .map((cat) => ({
        category: cat,
        items: filteredItems.filter((i) => i.category?.slug === cat.slug),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, filteredItems, selectedCategory]);

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="bg-[#FFFCF8] rounded-[28px] p-4 sm:p-5 border border-[#E8DED1] shadow-warm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#766A62] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lamb chops, biryani, truffle naan..."
              className="w-full h-11 pl-11 pr-10 rounded-full bg-[#FBF7F2] border border-[#E8DED1] text-sm text-[#221D1A] placeholder:text-[#A89A8B] focus:outline-none focus:ring-2 focus:ring-[#B84A32]/30 focus:border-[#B84A32]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#766A62] hover:text-[#221D1A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#766A62] pr-1 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
            </span>
            {DIET_FILTERS.map((df) => {
              const active = activeDiets.includes(df.id);
              return (
                <button
                  key={df.id}
                  type="button"
                  onClick={() => toggleDiet(df.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? df.id === "spicy"
                        ? "bg-[#B84A32] text-[#FBF7F2] border-[#B84A32]"
                        : "bg-[#4A6650] text-[#FBF7F2] border-[#4A6650]"
                      : "bg-[#FBF7F2] text-[#4E4540] border-[#E8DED1] hover:border-[#D4C6B5]"
                  }`}
                >
                  {df.id === "spicy" && <Flame className="w-3 h-3" />}
                  {(df.id === "vegetarian" || df.id === "vegan") && (
                    <Leaf className="w-3 h-3" />
                  )}
                  {df.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#221D1A] text-[#FBF7F2]"
                : "bg-[#F5EFE6] text-[#4E4540] hover:bg-[#E8DED1]"
            }`}
          >
            All Dishes ({initialItems.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-[#221D1A] text-[#FBF7F2]"
                  : "bg-[#F5EFE6] text-[#4E4540] hover:bg-[#E8DED1]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {grouped.length === 0 ? (
        <div className="text-center py-20 bg-[#FFFCF8] rounded-[28px] border border-[#E8DED1]">
          <p className="font-serif text-3xl text-[#221D1A] mb-2">
            No dishes match your filters
          </p>
          <p className="text-sm text-[#766A62] mb-5">
            Try clearing a dietary filter or searching another keyword.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setActiveDiets([]);
              setQuery("");
            }}
            className="px-6 py-2.5 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {grouped.map(({ category, items }) => (
            <section key={category.id} className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#E8DED1]">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#221D1A]">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="text-sm text-[#766A62] mt-1">
                      {category.description}
                    </p>
                  )}
                </div>
                <span className="text-xs font-medium text-[#766A62]">
                  {items.length} {items.length === 1 ? "dish" : "dishes"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    onSelect={setSelectedDish}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <DishModal dish={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
}
