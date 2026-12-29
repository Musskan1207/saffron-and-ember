import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/CartDrawer";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#B84A32",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Saffron & Ember — Wood-Fired Kitchen, Reservations & Ordering",
    template: "%s | Saffron & Ember",
  },
  description:
    "Warm, heritage-inspired wood-fired dining in Portland. Reserve a table by the hearth or order fresh saffron biryanis, grilled skewers, and blistered naan online.",
  applicationName: "Saffron & Ember",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Saffron & Ember",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
      { url: "/icons/icon-512.svg", type: "image/svg+xml", sizes: "512x512" },
    ],
    apple: [{ url: "/icons/icon-192.svg" }],
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Saffron & Ember" />
        <meta name="msapplication-TileColor" content="#B84A32" />
      </head>
      <body className="surface-warm min-h-screen flex flex-col antialiased text-[#221D1A]">
        <AuthProvider>
          <CartProvider>
            <ServiceWorkerRegister />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <MobileBottomNav />
            <CartDrawer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
