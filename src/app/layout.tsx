import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";

import { Suspense } from "react";

import { QueryProvider } from "@/components/providers/query-provider";
import { StoreProvider } from "@/components/providers/store-provider";
import { TopProgressBar } from "@/components/shared/top-progress-bar";
import { ToastProvider } from "@/components/ui/toast";

import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "OZYIN — Tech Gear, Gadgets & Accessories in Bangladesh",
    template: "%s | OZYIN Tech Store",
  },
  description:
    "Shop smartphones, audio gear, fast chargers, smartwatches, keyboards, and everyday tech accessories across Bangladesh with Cash on Delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <QueryProvider>
          <ToastProvider>
            <StoreProvider>{children}</StoreProvider>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
