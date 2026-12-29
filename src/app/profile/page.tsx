"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CalendarDays,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user, loading, setUser, logout } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");

  // Auth form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Profile editor fields
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editDietary, setEditDietary] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditPhone(user.phone || "");
      setEditDietary(user.dietaryPrefs || "");
      setEditAddress(user.address || "");
    }
  }, [user]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      setUser(data.user);
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMsg(null);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        phone: editPhone,
        dietaryPrefs: editDietary,
        address: editAddress,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      setSaveMsg("Profile preferences saved.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-[#766A62]">
        Loading profile…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
            Ember Rewards Member
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#221D1A]">
            {mode === "login" ? "Welcome back" : "Join the table"}
          </h1>
          <p className="text-sm text-[#766A62]">
            Save delivery details, view past reservations, and earn 10 Ember
            Points per dollar ordered.
          </p>
        </div>

        <form
          onSubmit={handleAuth}
          className="bg-[#FFFCF8] rounded-[32px] p-7 border border-[#E8DED1] shadow-warm-lg space-y-5"
        >
          <div className="grid grid-cols-2 p-1 rounded-full bg-[#F5EFE6]">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setAuthError(null);
              }}
              className={`py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                mode === "login" ? "bg-[#221D1A] text-[#FBF7F2]" : "text-[#4E4540]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setAuthError(null);
              }}
              className={`py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-[#221D1A] text-[#FBF7F2]"
                  : "text-[#4E4540]"
              }`}
            >
              Create Account
            </button>
          </div>

          {authError && (
            <div className="rounded-2xl bg-[#F6E4E4] border border-[#E5BDBD] text-[#8C2B2B] px-4 py-2.5 text-xs font-medium">
              {authError}
            </div>
          )}

          <div className="space-y-3.5">
            {mode === "register" && (
              <>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
                />
              </>
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={authBusy}
            className="w-full h-12 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] font-semibold text-sm shadow-ember transition-colors cursor-pointer"
          >
            {authBusy
              ? "Please wait…"
              : mode === "login"
                ? "Sign In"
                : "Create Account (+150 Bonus Pts)"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-8">
      {/* Header Card */}
      <div className="bg-[#221D1A] text-[#FBF7F2] rounded-[32px] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-warm-lg">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#B84A32] flex items-center justify-center shrink-0">
            <UserIcon className="w-7 h-7 text-[#FBF7F2]" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#F5C26B] font-semibold">
              {user.role === "ADMIN" ? "Kitchen & Host Admin" : "Ember Member"}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
              {user.name}
            </h1>
            <p className="text-sm text-[#C2B4A5]">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-5 bg-[#322B27] px-6 py-4 rounded-2xl border border-[#4E4540]/40">
          <Award className="w-8 h-8 text-[#F5C26B]" />
          <div>
            <p className="text-xs text-[#C2B4A5] uppercase tracking-wider">
              Ember Points
            </p>
            <p className="font-serif text-3xl font-semibold leading-none mt-0.5">
              {user.loyaltyPts}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/my-bookings"
          className="bg-[#FFFCF8] p-5 rounded-[24px] border border-[#E8DED1] shadow-warm hover:border-[#B84A32] transition-colors flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#F4E2DC] text-[#B84A32] flex items-center justify-center">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm text-[#221D1A]">My Bookings</p>
            <p className="text-xs text-[#766A62]">Manage reservations</p>
          </div>
        </Link>
        <Link
          href="/orders"
          className="bg-[#FFFCF8] p-5 rounded-[24px] border border-[#E8DED1] shadow-warm hover:border-[#B84A32] transition-colors flex items-center gap-3.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-[#F9EED9] text-[#8E5B13] flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm text-[#221D1A]">My Orders</p>
            <p className="text-xs text-[#766A62]">Track live status</p>
          </div>
        </Link>
        {user.role === "ADMIN" ? (
          <Link
            href="/admin"
            className="bg-[#FFFCF8] p-5 rounded-[24px] border border-[#B84A32]/40 shadow-warm hover:bg-[#F4E2DC]/40 transition-colors flex items-center gap-3.5"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#E6EEE8] text-[#35543C] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-[#221D1A]">Admin Portal</p>
              <p className="text-xs text-[#766A62]">Kitchen &amp; host tools</p>
            </div>
          </Link>
        ) : (
          <button
            type="button"
            onClick={logout}
            className="bg-[#FFFCF8] p-5 rounded-[24px] border border-[#E8DED1] shadow-warm hover:border-[#8C2B2B] transition-colors flex items-center gap-3.5 text-left cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#F6E4E4] text-[#8C2B2B] flex items-center justify-center">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-[#221D1A]">Sign Out</p>
              <p className="text-xs text-[#766A62]">End this session</p>
            </div>
          </button>
        )}
      </div>

      {/* Preferences Editor */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-[#FFFCF8] rounded-[32px] p-6 sm:p-8 border border-[#E8DED1] shadow-warm space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl font-semibold text-[#221D1A]">
            Dining Preferences
          </h2>
          {user.role === "ADMIN" && (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C2B2B] hover:underline cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          )}
        </div>

        {saveMsg && (
          <p className="rounded-2xl bg-[#E6EEE8] text-[#35543C] px-4 py-2.5 text-xs font-medium">
            {saveMsg}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
              Full Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
              Phone Number
            </label>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
              Default Delivery Address
            </label>
            <input
              type="text"
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              placeholder="Street, apartment, city"
              className="w-full h-11 rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 text-sm"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#766A62]">
              Dietary Notes &amp; Spice Preference
            </label>
            <textarea
              rows={2}
              value={editDietary}
              onChange={(e) => setEditDietary(e.target.value)}
              placeholder="e.g., Vegetarian, nut allergy, medium spice"
              className="w-full rounded-2xl border border-[#E8DED1] bg-[#FBF7F2] px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-7 py-3 rounded-full bg-[#B84A32] hover:bg-[#963824] text-[#FBF7F2] font-medium text-sm shadow-ember transition-colors cursor-pointer"
        >
          Save Preferences
        </button>
      </form>
    </div>
  );
}
