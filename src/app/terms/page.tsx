import { RESTAURANT_INFO } from "@/lib/constants";

export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
      <header className="space-y-2 border-b border-[#E8DED1] pb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
          Legal
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
          Terms of Service
        </h1>
        <p className="text-xs text-[#766A62]">Last updated: December 2026</p>
      </header>

      <div className="bg-[#FFFCF8] rounded-[28px] p-7 sm:p-10 border border-[#E8DED1] shadow-warm space-y-6 text-sm text-[#4E4540] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
            1. Table Reservations
          </h2>
          <p>
            Reservations are held for 15 minutes past the scheduled seating
            time. If your party is delayed, please call us at{" "}
            {RESTAURANT_INFO.phone}. Cancellations can be completed online in My
            Bookings up to 2 hours prior to dining.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
            2. Online Orders &amp; Pricing
          </h2>
          <p>
            All menu items are prepared fresh to order. Prices, taxes, and
            promotional discounts are calculated server-side at checkout. For
            food allergies, always note specifics in the special instructions
            field and understand our kitchen handles dairy, nuts, wheat, and
            shellfish.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
            3. Loyalty Points
          </h2>
          <p>
            Ember Points hold no cash value and are awarded on eligible online
            orders placed while signed in. We reserve the right to update
            program terms with advance notice.
          </p>
        </section>
      </div>
    </div>
  );
}
