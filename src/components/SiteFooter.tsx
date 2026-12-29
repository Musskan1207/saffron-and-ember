import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { BrandMark } from "./icons/BrandMark";
import { RESTAURANT_INFO } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="bg-[#221D1A] text-[#E8DED1] mt-20 pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#3A322D]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark className="w-9 h-9" />
              <div>
                <span className="font-serif text-2xl font-semibold text-[#FBF7F2] block leading-tight">
                  Saffron &amp; Ember
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#C2B4A5]">
                  Wood-Fired Kitchen
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#C2B4A5] leading-relaxed max-w-sm">
              Heritage spice craft meets live Oregon white oak embers. Pull up a
              chair by the hearth, or bring the warmth of our kitchen home.
            </p>
          </div>

          {/* Visit & Contact */}
          <div className="lg:col-span-4 space-y-3 text-sm">
            <h3 className="font-serif text-xl text-[#FBF7F2] mb-3">Visit Us</h3>
            <p className="flex items-start gap-2.5 text-[#D4C6B5]">
              <MapPin className="w-4 h-4 text-[#D48C29] shrink-0 mt-0.5" />
              <span>{RESTAURANT_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2.5 text-[#D4C6B5]">
              <Phone className="w-4 h-4 text-[#D48C29] shrink-0" />
              <span>{RESTAURANT_INFO.phone}</span>
            </p>
            <p className="flex items-center gap-2.5 text-[#D4C6B5]">
              <Mail className="w-4 h-4 text-[#D48C29] shrink-0" />
              <span>{RESTAURANT_INFO.email}</span>
            </p>
          </div>

          {/* Hours */}
          <div className="lg:col-span-2 space-y-2.5 text-sm">
            <h3 className="font-serif text-xl text-[#FBF7F2] mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D48C29]" /> Hours
            </h3>
            {RESTAURANT_INFO.hours.map((h) => (
              <div key={h.days} className="leading-snug">
                <p className="text-[#FBF7F2] font-medium">{h.days}</p>
                <p className="text-[#C2B4A5] text-xs">{h.time}</p>
              </div>
            ))}
          </div>

          {/* Links */}
          <div className="lg:col-span-2 space-y-2.5 text-sm">
            <h3 className="font-serif text-xl text-[#FBF7F2] mb-3">Explore</h3>
            <ul className="space-y-2 text-[#D4C6B5]">
              <li>
                <Link href="/about" className="hover:text-[#FBF7F2] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#FBF7F2] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#FBF7F2] transition-colors">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FBF7F2] transition-colors">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#F5C26B] text-[#D48C29] transition-colors font-medium">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A89A8B]">
          <p>© {new Date().getFullYear()} Saffron &amp; Ember Kitchen. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-[#FBF7F2]">About</Link>
            <Link href="/faq" className="hover:text-[#FBF7F2]">FAQ</Link>
            <Link href="/privacy" className="hover:text-[#FBF7F2]">Privacy</Link>
            <Link href="/terms" className="hover:text-[#FBF7F2]">Terms</Link>
            <Link href="/admin" className="hover:text-[#FBF7F2]">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
