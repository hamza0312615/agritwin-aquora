import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/site/SiteNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AgriTwin — Climate-Twin Farming Intelligence",
  description:
    "AgriTwin by Team DevTech for the NASA Space Apps Challenge 2026: a decision-support concept that matches farms with their climate twins using NASA Earth observations to guide crop rotation, water use, and disease planning.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="space-backdrop flex min-h-full flex-col bg-night text-slate-200">
        <SiteNav />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
