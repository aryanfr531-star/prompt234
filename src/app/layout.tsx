import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Source_Serif_4 } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Sleuth — Campus Lost & Found Detective",
  description:
    "AI-powered Lost & Found platform that matches, verifies ownership, and coordinates safe campus handovers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col font-sans bg-[var(--bg)] text-[var(--ink)] overflow-x-clip"
      >
        <Suspense
          fallback={
            <div className="h-16 border-b border-[var(--border)] bg-[rgba(251,249,244,0.8)]" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
      </body>
    </html>
  );
}
