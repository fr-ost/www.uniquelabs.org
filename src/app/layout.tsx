import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/env";
import "./globals.css";

// Two small files, both needed on every page. Headings use a single weight, so
// Sora is a static 600 file. It also holds the regular "L", "a", "b" and "s" of
// the wordmark (see .wordmark-light). Inter goes from 400 to 600. Asking for
// another weight shows the nearest one that exists.
const sora = localFont({
  src: [{ path: "./fonts/sora-latin-600.woff2", weight: "600", style: "normal" }],
  variable: "--font-sora",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

const inter = localFont({
  src: [{ path: "./fonts/inter-latin-400-600.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(siteUrl()),
    applicationName: "Unique Labs",
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#0d0d10",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable}`}>
      <body className="tone-ink">{children}</body>
    </html>
  );
}
