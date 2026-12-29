"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  DollarSign,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPrice, formatShortDate, formatTimeSlot } from "@/lib/format";
import { MenuCategoryDTO, MenuItemDTO } from "@/types/menu";

interface AdminReservation {
  id: string;
  code: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seatingArea: string;
  occasion: string | null;
  status: string;
}

interface AdminOrder {
  id: string;
  code: string;
  customerName: string;
  fulfillmentType: string;
  scheduledTime: string;
  totalCents: number;
  status: string;
  createdAt: string;
  items: { id: string; name: string; quantity: number }[];
}

export default function AdminPage() {
  const { user, loading: authLoading, setUser } = useAuth();
  const [tab, setTab] = useState<"orders" | "reservations" | "menu">("orders");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemDTO[]>([]);
  const [categories, setCategories] = useState<MenuCategoryDTO[]>([]);
  const [loading, setLoading] = useState(false);

  // Add new dish form
  const [showAddDish, setShowAddDish] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPrice, setNewPrice] = useState("19.50");
  const [newCategoryId, setNewCategoryId] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("/images/butter-chicken.jpg");
  const [newVeg, setNewVeg] = useState(false);

  // Admin login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginErr, setLoginErr] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ro, rr, rm] = await Promise.all([
        fetch("/api/orders?scope=all", { cache: "no-store" }),
        fetch("/api/reservations?scope=all", { cache: "no-store" }),
        fetch("/api/menu?includeUnavailable=true", { cache: "no-store" }),
      ]);
      if (ro.ok) {
        const d = await ro.json();
        setOrders(d.orders || []);
      }
      if (rr.ok) {
        const d = await rr.json();
        setReservations(d.reservations || []);
      }
      if (rm.ok) {
        const d = await rm.json();
        setMenuItems(d.items || []);
        setCategories(d.categories || []);
        if (d.categories?.length && !newCategoryId) {
          setNewCategoryId(d.categories[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [newCategoryId]);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      loadAll();
    }
  }, [user, loadAll]);

  const handleAdminLogin = async (email: string, password: string) => {
    setLoginErr(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginErr(data.error || "Sign in failed");
      return;
    }
    if (data.user.role !== "ADMIN") {
      setLoginErr("This account does not have admin privileges.");
      return;
    }
    setUser(data.user);
  };

  const updateOrderStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
    }
  };

  const updateResStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    }
  };

  const toggleDishAvailable = async (item: MenuItemDTO) => {
    const res = await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    if (res.ok) {
      setMenuItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, isAvailable: !item.isAvailable } : i
        )
      );
    }
  };

  const handleCreateDish = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceCents = Math.round(parseFloat(newPrice) * 100);
    if (Number.isNaN(priceCents) || priceCents < 100) return;
    const res = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        description: newDesc,
        priceCents,
        categoryId: newCategoryId,
        imageUrl: newImageUrl,
        isVegetarian: newVeg,
      }),
    });
    if (res.ok) {
      setNewName("");
      setNewDesc("");
      setNewPrice("19.50");
      setShowAddDish(false);
      loadAll();
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#766A62]">
        Loading admin portal…
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-md mx-auto px-4 py-16 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#221D1A] text-[#F5C26B] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-4xl font-semibold text-[#221D1A]">
            Host &amp; Kitchen Admin
          </h1>
          <p className="text-sm text-[#766A62]">
            Sign in with an admin account to manage live orders, table bookings,
            and menu availability.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAdminLogin(loginEmail, loginPassword);
          }}
          className="bg-[#FFFCF8] rounded-[32px] p-7 border border-[#E8DED1] shadow-warm-lg space-y-4"
        >
          {loginErr && (
            <p className="rounded-xl bg-[#F6E4E4] text-[#8C2B2B] px-3.5 py-2 text-xs font-medium">
              {loginErr}
            </p>
          )}
          <input
            type="email"
            required
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            placeholder="Admin email"
            className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
          />
          <input
            type="password"
            required
            autoComplete="current-password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            placeholder="Password"
            className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
          />
          <button
            type="submit"
            className="w-full h-11 rounded-full bg-[#221D1A] text-[#FBF7F2] text-sm font-semibold cursor-pointer"
          >
            Sign In to Admin
          </button>
        </form>
      </div>
    );
  }

  const activeOrders = orders.filter(
    (o) => o.status !== "COMPLETED" && o.status !== "CANCELLED"
  ).length;
  const totalRevenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.totalCents, 0);
  const totalCovers = reservations
    .filter((r) => r.status === "CONFIRMED" || r.status === "SEATED")
    .reduce((sum, r) => sum + r.partySize, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
            Operations Console
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
            Saffron &amp; Ember Admin
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFFCF8] border border-[#D4C6B5] text-sm font-medium text-[#221D1A] hover:bg-[#F5EFE6] cursor-pointer self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Active Orders",
            value: activeOrders,
            icon: ShoppingBag,
            tint: "bg-[#F4E2DC] text-[#B84A32]",
          },
          {
            label: "Upcoming Covers",
            value: totalCovers,
            icon: CalendarDays,
            tint: "bg-[#F9EED9] text-[#8E5B13]",
          },
          {
            label: "Order Revenue",
            value: formatPrice(totalRevenue),
            icon: DollarSign,
            tint: "bg-[#E6EEE8] text-[#35543C]",
          },
          {
            label: "Live Menu Dishes",
            value: menuItems.filter((m) => m.isAvailable).length,
            icon: UtensilsCrossed,
            tint: "bg-[#F5EFE6] text-[#4E4540]",
          },
        ].map(({ label, value, icon: Icon, tint }) => (
          <div
            key={label}
            className="bg-[#FFFCF8] rounded-[24px] p-5 border border-[#E8DED1] shadow-warm flex items-center gap-4"
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${tint}`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#766A62] font-medium">{label}</p>
              <p className="font-serif text-3xl font-semibold text-[#221D1A]">
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1.5 rounded-full bg-[#F5EFE6] border border-[#E8DED1]">
        {(
          [
            { id: "orders", label: `Orders (${orders.length})` },
            { id: "reservations", label: `Reservations (${reservations.length})` },
            { id: "menu", label: `Menu (${menuItems.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              tab === t.id ? "bg-[#221D1A] text-[#FBF7F2]" : "text-[#4E4540]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ORDERS TAB */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-[#766A62] py-12 text-center">
              No orders yet.
            </p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-[#FFFCF8] rounded-[24px] p-5 border border-[#E8DED1] shadow-warm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-[#F5EFE6] px-2.5 py-1 rounded-lg">
                      {order.code}
                    </span>
                    <StatusBadge status={order.status} />
                    <span className="text-xs text-[#766A62]">
                      {order.fulfillmentType} · {order.scheduledTime}
                    </span>
                  </div>
                  <p className="font-semibold text-[#221D1A]">
                    {order.customerName} — {formatPrice(order.totalCents)}
                  </p>
                  <p className="text-xs text-[#766A62]">
                    {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.status === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "PREPARING")}
                      className="px-4 py-2 rounded-full bg-[#B84A32] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                    >
                      Start Firing
                    </button>
                  )}
                  {order.status === "PREPARING" && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "READY")}
                      className="px-4 py-2 rounded-full bg-[#4A6650] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                    >
                      Mark Ready
                    </button>
                  )}
                  {order.status === "READY" && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "COMPLETED")}
                      className="px-4 py-2 rounded-full bg-[#221D1A] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                    >
                      Complete
                    </button>
                  )}
                  {order.status !== "CANCELLED" && order.status !== "COMPLETED" && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, "CANCELLED")}
                      className="px-3.5 py-2 rounded-full border border-[#E5BDBD] text-[#8C2B2B] text-xs font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* RESERVATIONS TAB */}
      {tab === "reservations" && (
        <div className="space-y-4">
          {reservations.map((r) => (
            <div
              key={r.id}
              className="bg-[#FFFCF8] rounded-[24px] p-5 border border-[#E8DED1] shadow-warm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-[#F5EFE6] px-2.5 py-1 rounded-lg">
                    {r.code}
                  </span>
                  <StatusBadge status={r.status} />
                  <span className="text-xs text-[#766A62]">
                    {r.seatingArea}
                    {r.occasion ? ` · ${r.occasion}` : ""}
                  </span>
                </div>
                <p className="font-semibold text-[#221D1A]">
                  {r.guestName} · {r.partySize} guests
                </p>
                <p className="text-xs text-[#766A62]">
                  {formatShortDate(r.date)} at {formatTimeSlot(r.timeSlot)} ·{" "}
                  {r.guestPhone}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {r.status === "CONFIRMED" && (
                  <button
                    type="button"
                    onClick={() => updateResStatus(r.id, "SEATED")}
                    className="px-4 py-2 rounded-full bg-[#4A6650] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                  >
                    Seat Party
                  </button>
                )}
                {r.status === "SEATED" && (
                  <button
                    type="button"
                    onClick={() => updateResStatus(r.id, "COMPLETED")}
                    className="px-4 py-2 rounded-full bg-[#221D1A] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                  >
                    Complete
                  </button>
                )}
                {r.status !== "CANCELLED" && r.status !== "COMPLETED" && (
                  <button
                    type="button"
                    onClick={() => updateResStatus(r.id, "CANCELLED")}
                    className="px-3.5 py-2 rounded-full border border-[#E5BDBD] text-[#8C2B2B] text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MENU TAB */}
      {tab === "menu" && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddDish((v) => !v)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B84A32] text-[#FBF7F2] text-xs font-semibold cursor-pointer shadow-ember"
            >
              <Plus className="w-4 h-4" /> Add New Dish
            </button>
          </div>

          {showAddDish && (
            <form
              onSubmit={handleCreateDish}
              className="bg-[#FFFCF8] rounded-[24px] p-6 border border-[#E8DED1] shadow-warm grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Dish name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Price (e.g. 22.00)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
              />
              <select
                value={newCategoryId}
                onChange={(e) => setNewCategoryId(e.target.value)}
                className="h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Image URL"
                className="h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Short appetizing description"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="sm:col-span-2 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 py-2.5 text-sm"
              />
              <div className="sm:col-span-2 flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-[#4E4540]">
                  <input
                    type="checkbox"
                    checked={newVeg}
                    onChange={(e) => setNewVeg(e.target.checked)}
                  />
                  Vegetarian
                </label>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#221D1A] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                >
                  Save Dish
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className={`bg-[#FFFCF8] rounded-[24px] p-4 border shadow-warm flex items-center gap-3.5 ${
                  item.isAvailable
                    ? "border-[#E8DED1]"
                    : "border-[#E5BDBD] opacity-70"
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-16 h-16 rounded-2xl object-cover shrink-0 bg-[#F5EFE6]"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[#221D1A] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#766A62]">
                    {formatPrice(item.priceCents)} · {item.category?.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleDishAvailable(item)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 ${
                    item.isAvailable
                      ? "bg-[#E6EEE8] text-[#35543C]"
                      : "bg-[#F6E4E4] text-[#8C2B2B]"
                  }`}
                >
                  {item.isAvailable ? "In Stock" : "86'd"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
