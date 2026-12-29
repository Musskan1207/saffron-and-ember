import Link from "next/link";
import { Flame, HeartHandshake, Leaf, MapPin, Phone, Clock } from "lucide-react";
import { RESTAURANT_INFO } from "@/lib/constants";

export const metadata = {
  title: "About",
  description: "The story, hearth philosophy, and local sourcing behind Saffron & Ember.",
};

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-20">
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
            Our Story
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#221D1A] leading-[1.06]">
            Born from glowing coals and family spice tins.
          </h1>
          <p className="text-[#4E4540] leading-relaxed text-base sm:text-lg">
            Saffron &amp; Ember opened its doors on Mercer Street with a simple
            belief: the finest hospitality smells faintly of toasted cardamom,
            warm sourdough, and wood smoke.
          </p>
          <p className="text-[#4E4540] leading-relaxed">
            Founded by Chef Maya Kulkarni and her team, our kitchen pairs
            Pacific Northwest farms with heirloom South Asian and Persian pantry
            traditions—slow-roasting Oregon vegetables, pasture-raised lamb, and
            wild line-caught seafood over live oak embers.
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-[32px] overflow-hidden border border-[#E8DED1] shadow-warm-lg aspect-[4/3] bg-[#E8DED1]">
            <img
              src="/images/hearth-dining.jpg"
              alt="The warm dining room at Saffron & Ember"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Flame,
            title: "Live Oak Hearth",
            desc: "We never rush with gas burners. Our custom clay oven burns seasoned white oak and almond wood to build layered caramelization and aroma.",
          },
          {
            icon: Leaf,
            title: "Whole-Spice Pantry",
            desc: "Every curry base starts with whole spices toasted dry each morning—never pre-ground blends—paired with single-origin Kashmiri saffron.",
          },
          {
            icon: HeartHandshake,
            title: "Neighborly Table",
            desc: "Whether celebrating an anniversary by the fire or picking up weeknight butter chicken, every guest receives the same unhurried care.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-[#FFFCF8] rounded-[28px] p-7 border border-[#E8DED1] shadow-warm space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F4E2DC] text-[#B84A32] flex items-center justify-center">
              <Icon className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
              {title}
            </h2>
            <p className="text-sm text-[#4E4540] leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      <section className="bg-[#FFFCF8] rounded-[32px] p-8 sm:p-12 border border-[#E8DED1] shadow-warm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
            Visit Mercer Street
          </p>
          <h2 className="font-serif text-4xl font-semibold text-[#221D1A]">
            Hours &amp; Location
          </h2>
          <p className="flex items-start gap-2.5 text-[#4E4540] text-sm">
            <MapPin className="w-4 h-4 text-[#B84A32] shrink-0 mt-0.5" />
            <span>{RESTAURANT_INFO.address}</span>
          </p>
          <p className="flex items-center gap-2.5 text-[#4E4540] text-sm">
            <Phone className="w-4 h-4 text-[#B84A32] shrink-0" />
            <span>{RESTAURANT_INFO.phone}</span>
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/reserve"
              className="px-6 py-3 rounded-full bg-[#B84A32] text-[#FBF7F2] text-sm font-medium shadow-ember"
            >
              Reserve a Table
            </Link>
            <Link
              href="/menu"
              className="px-6 py-3 rounded-full border border-[#D4C6B5] text-[#221D1A] text-sm font-medium"
            >
              Explore Menu
            </Link>
          </div>
        </div>

        <div className="bg-[#FBF7F2] rounded-2xl p-6 border border-[#E8DED1] space-y-3">
          <h3 className="font-serif text-2xl font-semibold text-[#221D1A] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#B84A32]" /> Dining Room Hours
          </h3>
          {RESTAURANT_INFO.hours.map((h) => (
            <div
              key={h.days}
              className="flex items-center justify-between text-sm py-2 border-b border-[#E8DED1] last:border-b-0"
            >
              <span className="font-semibold text-[#221D1A]">{h.days}</span>
              <span className="text-[#4E4540]">{h.time}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
