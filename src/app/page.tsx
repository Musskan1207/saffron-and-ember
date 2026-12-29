import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Flame,
  MapPin,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { RESTAURANT_INFO } from "@/lib/constants";
import { FeaturedDishesGrid } from "@/components/FeaturedDishesGrid";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [signatureDishes, reviews] = await Promise.all([
    prisma.menuItem.findMany({
      where: { isAvailable: true, isSignature: true },
      include: { category: { select: { id: true, slug: true, name: true } } },
      take: 6,
      orderBy: { priceCents: "desc" },
    }),
    prisma.review.findMany({ take: 3, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-20 md:space-y-28">
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4E2DC] text-[#963824] text-xs font-semibold tracking-wider uppercase">
              <Flame className="w-3.5 h-3.5" /> Wood-Fired Spice · Portland
            </div>

            <h1 className="font-serif text-[46px] sm:text-6xl xl:text-[68px] font-semibold leading-[1.03] tracking-tight text-[#221D1A]">
              Slow-simmered saffron, <span className="italic text-[#B84A32]">live oak</span> embers.
            </h1>

            <p className="text-base sm:text-lg text-[#4E4540] leading-relaxed max-w-lg">
              Warm heirloom hospitality centered around a roaring clay hearth.
              Gather by candlelight for tasting plates and saffron biryanis—or
              order fresh from the fire to your table at home.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href="/reserve"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] font-medium text-sm sm:text-base transition-all shadow-ember"
              >
                <CalendarDays className="w-4 h-4" /> Reserve a Table
              </Link>
              <Link
                href="/order"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FFFCF8] hover:bg-[#F5EFE6] text-[#221D1A] border border-[#D4C6B5] font-medium text-sm sm:text-base transition-colors"
              >
                <ShoppingBag className="w-4 h-4" /> Order Online
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-[#E8DED1] text-sm text-[#4E4540]">
              <div className="flex items-center gap-1.5">
                <div className="flex text-[#D48C29]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="font-semibold text-[#221D1A]">4.9</span>
                <span className="text-[#766A62]">(640+ reviews)</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#766A62]">
                <Clock className="w-4 h-4 text-[#B84A32]" />
                <span>Open tonight until 10 PM</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative rounded-[32px] overflow-hidden shadow-warm-lg border border-[#E8DED1] aspect-[4/3] sm:aspect-[16/11] bg-[#E8DED1]">
              <img
                src="/images/hero-feast.jpg"
                alt="Warm candlelit feast at Saffron & Ember with curry bowls, blistered naan, and saffron rice"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#221D1A]/50 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex items-end justify-between gap-4">
                <div className="bg-[#FBF7F2]/92 backdrop-blur-md rounded-2xl px-4 py-3 border border-[#E8DED1]/70 shadow-lg max-w-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B84A32]">
                    Tonight&apos;s Hearth Special
                  </p>
                  <p className="font-serif text-xl font-semibold text-[#221D1A]">
                    Clay-Pot Saffron Lamb Biryani
                  </p>
                  <p className="text-xs text-[#766A62]">
                    Use code <span className="font-semibold text-[#221D1A]">EMBER10</span> for 10% off online
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIGNATURE DISHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
              From the Hearth &amp; Copper Pot
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
              Signature Plates
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B84A32] hover:text-[#963824] transition-colors group"
          >
            Explore full menu
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <FeaturedDishesGrid dishes={signatureDishes} />
      </section>

      {/* STORY / HEARTH SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FFFCF8] rounded-[36px] border border-[#E8DED1] shadow-warm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[460px] bg-[#E8DED1]">
            <img
              src="/images/hearth-dining.jpg"
              alt="Warm candlelit dining room at Saffron & Ember"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
              Our Philosophy
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A] leading-tight">
              A dining room built around fire, spice &amp; unhurried evenings.
            </h2>
            <p className="text-[#4E4540] leading-relaxed">
              Every morning, we grind whole Kashmiri chilies, green cardamom,
              and toasted fennel by hand while our clay hearth warms over
              seasoned Oregon oak. The result is food that tastes deeply
              rooted, brightly modern, and undeniably comforting.
            </p>
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-[#E8DED1]">
              <div>
                <p className="font-serif text-3xl font-semibold text-[#B84A32]">
                  24 hr
                </p>
                <p className="text-xs text-[#766A62]">Slow-simmered black dal</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#B84A32]">
                  48 hr
                </p>
                <p className="text-xs text-[#766A62]">Fermented hearth naan</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-[#B84A32]">
                  100%
                </p>
                <p className="text-xs text-[#766A62]">Oak &amp; almond wood fire</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#221D1A] text-[#FBF7F2] text-sm font-medium hover:bg-[#3A322D] transition-colors"
              >
                Read Our Story <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/reserve"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#D4C6B5] text-[#221D1A] text-sm font-medium hover:bg-[#F5EFE6] transition-colors"
              >
                Book the Chef&apos;s Hearth
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* GUEST REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
            Around the Table
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
            Kind Words from Guests
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#FFFCF8] rounded-[28px] p-7 border border-[#E8DED1] shadow-warm flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex text-[#D48C29]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="font-serif text-[22px] leading-snug text-[#221D1A] italic">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>
              <div className="pt-4 border-t border-[#F0E8DC] flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-[#221D1A]">
                    {rev.author}
                  </p>
                  <p className="text-xs text-[#766A62]">{rev.role}</p>
                </div>
                {rev.dish && (
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F5EFE6] text-[#4E4540] max-w-[140px] truncate">
                    {rev.dish}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DUAL ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[36px] bg-[#B84A32] text-[#FBF7F2] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-warm-lg">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#F5C26B] font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Save your evening
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
              Your table by the embers is waiting tonight.
            </h2>
            <p className="text-[#F4E2DC] leading-relaxed max-w-xl flex flex-wrap items-center gap-x-4 gap-y-1 text-sm sm:text-base">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#F5C26B]" />
                {RESTAURANT_INFO.address}
              </span>
              <span>·</span>
              <span>{RESTAURANT_INFO.phone}</span>
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-end">
            <Link
              href="/reserve"
              className="px-7 py-3.5 rounded-full bg-[#FBF7F2] text-[#221D1A] hover:bg-[#F5EFE6] font-semibold text-sm text-center transition-colors"
            >
              Reserve a Table
            </Link>
            <Link
              href="/order"
              className="px-7 py-3.5 rounded-full bg-[#963824] text-[#FBF7F2] border border-[#FBF7F2]/30 hover:bg-[#7E2D1C] font-semibold text-sm text-center transition-colors"
            >
              Order Pickup / Delivery
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
