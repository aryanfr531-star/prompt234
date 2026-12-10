import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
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
      className={`${geistSans.variable} h-full antialiased dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col font-sans bg-[#070c18] text-slate-100"
      >
        <Suspense
          fallback={
            <div className="h-16 border-b border-white/[0.08] bg-[#070c18]/90" />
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
