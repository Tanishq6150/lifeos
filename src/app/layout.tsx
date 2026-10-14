import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileShell } from "@/components/layout/mobile-shell";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LifeOS — Goal-Based Life Planner",
  description:
    "Turn your priorities into a realistic plan for today. Track goals, exams, habits, and daily progress.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "LifeOS",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0a0a0a",
};

import { Suspense } from "react";
import { PwaRegister } from "@/components/pwa-register";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <PwaRegister />
        <TooltipProvider>
          <Suspense fallback={null}>
            <MobileShell>{children}</MobileShell>
          </Suspense>
        </TooltipProvider>
      </body>
    </html>
  );
}
