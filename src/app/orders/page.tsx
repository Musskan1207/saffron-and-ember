import { Suspense } from "react";
import { BookingsAndOrdersView } from "@/components/BookingsAndOrdersView";

export const metadata = {
  title: "My Orders",
};

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-sm text-[#766A62]">
          Loading orders…
        </div>
      }
    >
      <BookingsAndOrdersView defaultTab="orders" />
    </Suspense>
  );
}
