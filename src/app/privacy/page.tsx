import { RESTAURANT_INFO } from "@/lib/constants";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-8">
      <header className="space-y-2 border-b border-[#E8DED1] pb-6">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
          Legal
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#766A62]">Last updated: December 2026</p>
      </header>

      <div className="bg-[#FFFCF8] rounded-[28px] p-7 sm:p-10 border border-[#E8DED1] shadow-warm space-y-6 text-sm text-[#4E4540] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
            1. Information We Collect
          </h2>
          <p>
            When you reserve a table, place an online order, or create a member
            profile with {RESTAURANT_INFO.name}, we collect your name, email
            address, phone number, delivery address (when applicable), and any
            dietary preferences you choose to share.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
            2. How We Use Your Information
          </h2>
          <p>
            Your details are used strictly to confirm table reservations,
            prepare and fulfill online orders, track Ember Loyalty Points, and
            communicate urgent updates regarding your seating or pickup time.
            We never sell guest contact information to third parties.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
            3. Local Storage &amp; Session Cookies
          </h2>
          <p>
            We use essential session cookies to keep you signed in securely and
            browser localStorage to preserve your order bag between visits.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-[#221D1A]">
            4. Contact &amp; Data Requests
          </h2>
          <p>
            To update or delete your guest account, contact us anytime at{" "}
            <span className="font-medium text-[#221D1A]">
              {RESTAURANT_INFO.email}
            </span>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
