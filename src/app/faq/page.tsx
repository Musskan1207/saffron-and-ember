"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { FAQ_ITEMS, RESTAURANT_INFO } from "@/lib/constants";

export default function FaqPage() {
  const [query, setQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    ...Array.from(new Set(FAQ_ITEMS.map((i) => i.category))),
  ];

  const filtered = FAQ_ITEMS.filter((item) => {
    if (category !== "All" && item.category !== category) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-10">
      <header className="text-center space-y-3 max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
          Frequently Asked
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#221D1A]">
          Questions &amp; Answers
        </h1>
        <p className="text-[#4E4540]">
          Everything you need to know about reservations, online ordering,
          dietary accommodations, and dining by the hearth.
        </p>
      </header>

      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#766A62] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search allergies, promo codes, cancellations..."
            className="w-full h-12 pl-11 pr-4 rounded-full bg-[#FFFCF8] border border-[#E8DED1] shadow-warm text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? "bg-[#221D1A] text-[#FBF7F2]"
                  : "bg-[#F5EFE6] text-[#4E4540] hover:bg-[#E8DED1]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="bg-[#FFFCF8] rounded-[24px] border border-[#E8DED1] shadow-warm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B84A32] mb-0.5">
                    {item.category}
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
                    {item.q}
                  </h2>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#766A62] shrink-0 transition-transform ${
                    isOpen ? "rotate-180 text-[#B84A32]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-[#4E4540] leading-relaxed border-t border-[#F0E8DC] pt-4">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-[#F4E2DC] rounded-[28px] p-8 text-center space-y-3 border border-[#E4BFB5]">
        <h3 className="font-serif text-3xl font-semibold text-[#221D1A]">
          Still curious about something?
        </h3>
        <p className="text-sm text-[#4E4540]">
          Reach our host desk at {RESTAURANT_INFO.phone} or{" "}
          {RESTAURANT_INFO.email}.
        </p>
        <div className="pt-1 flex justify-center gap-3">
          <Link
            href="/reserve"
            className="px-6 py-2.5 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium shadow-ember"
          >
            Reserve a Table
          </Link>
        </div>
      </div>
    </div>
  );
}
