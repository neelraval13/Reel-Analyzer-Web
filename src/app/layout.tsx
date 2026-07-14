import type { Metadata, Viewport } from "next";
import React from "react";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";

import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://instagram-reel-analyzer.neelluu.com"),
  title: "Reel Analyzer",
  description:
    "Share an Instagram reel from your phone and get an instant, AI-written breakdown of what's in it.",
  openGraph: {
    title: "Reel Analyzer",
    description:
      "Share an Instagram reel from your phone and get an instant, AI-written breakdown of what's in it.",
    type: "website",
    url: "/",
  },
  // Invite-only personal tool, so it stays out of search indexes. Flip to
  // index: true if you ever want the landing page discoverable.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0e12",
};

const RootLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <html
    lang="en"
    className={`${display.variable} ${sans.variable} ${mono.variable}`}
  >
    <body>{children}</body>
  </html>
);

export default RootLayout;
