import type { Metadata, Viewport } from "next";
import { Anton, DM_Sans, Permanent_Marker, Space_Mono } from "next/font/google";
import { Suspense } from "react";
import HashJump from "@/components/HashJump";
import CartDrawer from "@/components/shop/CartDrawer";
import SmoothScroll from "@/components/SmoothScroll";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

const marker = Permanent_Marker({
  variable: "--font-permanent-marker",
  weight: "400",
  subsets: ["latin"],
});

const mono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const sans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Daily Nourish by Srivats | Nuts, Seeds & Cereal Powder Mix",
  description:
    "Dadi's wholesome blend of nuts, seeds and cereals. High protein, high fibre, zero trans fat, no preservatives. Stir it into your daily glass of milk.",
};

export const viewport: Viewport = {
  themeColor: "#123f41",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${marker.variable} ${mono.variable} ${sans.variable} antialiased`}
    >
      <body>
        <SmoothScroll />
        <Suspense><HashJump /></Suspense>
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
