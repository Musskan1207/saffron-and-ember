export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    CONFIRMED: "bg-[#F9EED9] text-[#8E5B13] border-[#EAD09D]",
    PREPARING: "bg-[#F4E2DC] text-[#963824] border-[#E4BFB5]",
    READY: "bg-[#E6EEE8] text-[#35543C] border-[#BDD3C2]",
    SEATED: "bg-[#E6EEE8] text-[#35543C] border-[#BDD3C2]",
    COMPLETED: "bg-[#EFEAE2] text-[#4E4540] border-[#D4C6B5]",
    CANCELLED: "bg-[#F6E4E4] text-[#8C2B2B] border-[#E5BDBD]",
  };
  const labels: Record<string, string> = {
    CONFIRMED: "Confirmed",
    PREPARING: "Preparing",
    READY: "Ready",
    SEATED: "Seated",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || "bg-[#EFEAE2] text-[#4E4540] border-[#D4C6B5]"
      }`}
    >
      {labels[status] || status}
    </span>
  );
}
