import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const satoshi = localFont({
  variable: "--font-satoshi",
  src: [
    { path: "../fonts/Satoshi-Regular.woff2", weight: "400" },
    { path: "../fonts/Satoshi-Medium.woff2", weight: "500" },
  ],
});
const mono = JetBrains_Mono({ variable: "--font-jb", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Foge Studio · Systems and Labs",
  description:
    "Foge Studio engineers production software through Foge Systems and runs independent applied research through Foge Labs.",
  icons: { icon: "/logo.svg" },
};

export const viewport: Viewport = { themeColor: "#050406" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${satoshi.variable} ${mono.variable}`}>
      <head>
        {/* Clash Display is not in the local assets, so it comes from Fontshare's CDN. */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=clash-display@400&display=swap" />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
