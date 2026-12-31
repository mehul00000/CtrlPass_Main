import type { Metadata, Viewport } from "next";
import { Outfit, Inter } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ChromeGate from "@/components/layout/ChromeGate";
import Cursor from "@/components/motion/Cursor";
import { site } from "@/data/site";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "CtrlPass — Freelancing Marketplace for Elite Talent",
    template: "%s — CtrlPass",
  },
  description: site.description,
  keywords: [
    "CtrlPass",
    "freelancing marketplace",
    "hire freelancers",
    "freelance services",
    "remote talent",
    "Next.js developers",
    "UI/UX designers",
  ],
  openGraph: {
    type: "website",
    siteName: "CtrlPass",
    title: "CtrlPass — Hire Elite Freelancers. Build & Ship.",
    description: site.description,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: "CtrlPass — Hire Elite Freelancers. Build & Ship.",
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#38000a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} ${GeistMono.variable}`}
    >
      <body className="bg-ink font-sans text-white antialiased">
        <AppProviders>
          <SmoothScroll>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-accent focus:px-6 focus:py-3 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-white"
            >
              Skip to content
            </a>
            <Cursor />
            <ChromeGate>
              <Navbar />
            </ChromeGate>
            <main id="main">{children}</main>
            <ChromeGate>
              <Footer />
            </ChromeGate>
          </SmoothScroll>
        </AppProviders>
      </body>
    </html>
  );
}
