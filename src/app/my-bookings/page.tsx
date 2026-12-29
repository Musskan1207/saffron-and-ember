import { Suspense } from "react";
import { BookingsAndOrdersView } from "@/components/BookingsAndOrdersView";

export const metadata = {
  title: "My Bookings",
};

export default function MyBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-sm text-[#766A62]">
          Loading reservations…
        </div>
      }
    >
      <BookingsAndOrdersView defaultTab="bookings" />
    </Suspense>
  );
}
