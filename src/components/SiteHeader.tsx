"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { BrandMark } from "./icons/BrandMark";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

const DESKTOP_LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/reserve", label: "Reserve" },
  { href: "/order", label: "Order" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/my-bookings", label: "My Bookings" },
  { href: "/profile", label: "Profile" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { totalCount, setDrawerOpen } = useCart();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-[#FBF7F2]/92 backdrop-blur-md border-b border-[#E8DED1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[74px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <BrandMark className="w-9 h-9 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="font-serif text-[22px] sm:text-2xl font-semibold tracking-tight text-[#221D1A] block">
              Saffron &amp; Ember
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.22em] text-[#766A62]">
              Wood-Fired Kitchen
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2"
        >
          {DESKTOP_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#F4E2DC] text-[#963824]"
                    : "text-[#4E4540] hover:text-[#221D1A] hover:bg-[#F5EFE6]"
                }`}
              >
                {link.label === "Profile" && user
                  ? user.name.split(" ")[0]
                  : link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open cart with ${totalCount} items`}
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#221D1A] text-[#FBF7F2] text-sm font-medium hover:bg-[#3A322D] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold flex items-center justify-center ${
                totalCount > 0
                  ? "bg-[#B84A32] text-[#FBF7F2]"
                  : "bg-[#4E4540] text-[#E8DED1]"
              }`}
            >
              {totalCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
