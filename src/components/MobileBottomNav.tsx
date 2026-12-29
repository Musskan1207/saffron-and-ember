"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UtensilsCrossed, CalendarDays, ShoppingBag, User } from "lucide-react";
import { useCart } from "@/context/CartContext";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/reserve", label: "Reserve", icon: CalendarDays },
  { href: "/orders", label: "Orders", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { totalCount } = useCart();

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFCF8]/95 backdrop-blur-lg border-t border-[#E8DED1] shadow-[0_-4px_20px_-6px_rgba(34,29,26,0.08)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-5 h-[66px] max-w-lg mx-auto px-1">
        {TABS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/"
              ? pathname === "/"
              : href === "/orders"
                ? pathname.startsWith("/orders") ||
                  pathname.startsWith("/order") ||
                  pathname.startsWith("/my-bookings")
                : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive ? "text-[#B84A32]" : "text-[#766A62] hover:text-[#221D1A]"
              }`}
            >
              <span
                className={`relative flex items-center justify-center w-10 h-7 rounded-full transition-colors ${
                  isActive ? "bg-[#F4E2DC]" : ""
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.2 : 1.8} />
                {label === "Orders" && totalCount > 0 && (
                  <span className="absolute -top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#B84A32] text-[#FBF7F2] text-[10px] font-bold flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
