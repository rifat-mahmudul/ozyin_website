import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Globe,
  Headphones,
  Layers,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Link from "next/link";

import { RevealOnScroll } from "@/components/shared/reveal-on-scroll";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how OZYIN brings 100% genuine tech gear, transparent BDT pricing, OTP-protected checkout, and fast nationwide delivery across Bangladesh.",
};

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    accent: "from-brand to-[#ff7b38]",
    title: "100% Genuine Gear Only",
    text: "Every smartphone, audio device, GaN charger, and smartwatch is sourced from verified distributors and official brand partners—never refurbished or counterfeit.",
  },
  {
    icon: Cpu,
    accent: "from-[#d93f00] to-brand",
    title: "Pre-Dispatch Quality Check",
    text: "Before leaving our Dhaka fulfillment hub, our hardware specialists verify factory seals, SKU codes, and shock-safe packaging so your tech arrives spotless.",
  },
  {
    icon: Truck,
    accent: "from-brand to-amber-500",
    title: "Fast Nationwide Delivery",
    text: "Reliable courier dispatch across Dhaka Metro and all 64 districts of Bangladesh, with flexible Cash on Delivery, bKash, and Nagad payment options.",
  },
  {
    icon: Headphones,
    accent: "from-[#b83200] to-brand",
    title: "Real Human Tech Support",
    text: "Need help checking fast-charge wattage, device compatibility, or courier status? Chat directly with our Dhaka desk without automated bots in the way.",
  },
];

const PIPELINE = [
  {
    step: "Step 01",
    title: "Verified Brand Sourcing",
    desc: "We partner directly with authorized distributors to keep fake accessories and gray-market clones out of our catalog.",
  },
  {
    step: "Step 02",
    title: "Hub Seal & Spec Audit",
    desc: "Every parcel is scanned against its exact variant SKU, protective-wrapped, and logged before dispatch.",
  },
  {
    step: "Step 03",
    title: "OTP-Protected Delivery",
    desc: "6-digit OTP login & order checks protect your account, while verified buyer reviews stay locked to delivered orders.",
  },
];

export default function AboutPage() {
  return (
    <StorefrontShell showExploreProducts={false}>
      <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Black + Brand Gradient Hero */}
        <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b0d13] via-[#1c110c] to-[#9e2b00] p-8 text-white shadow-[0_24px_60px_-20px_rgba(11,13,19,0.55)] sm:p-12">
          <div
            aria-hidden="true"
            className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-12 h-80 w-80 rounded-full bg-brand/30 blur-3xl"
          />

          <div className="relative grid items-end gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/20 px-3.5 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-brand" />
                About OZYIN Bangladesh
              </span>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Quality-checked tech gear built for daily trust across Bangladesh.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                We built OZYIN with one clear standard: make buying genuine smartphones, audio hardware, fast chargers, wearables, and workspace accessories effortless—with upfront BDT pricing, OTP-secured accounts, and real local support.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/shop">
                  <Button
                    size="lg"
                    className="gap-2 bg-brand text-white shadow-lg hover:bg-brand-hover"
                  >
                    Explore Tech Catalog
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    Talk to Our Team
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              {[
                { label: "Coverage", value: "64 Districts" },
                { label: "Sourcing", value: "Verified Gear" },
                { label: "Account Safety", value: "OTP Verified" },
                { label: "Dhaka Dispatch", value: "1–2 Days" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/15 bg-black/25 p-4 backdrop-blur-xs"
                >
                  <p className="text-[11px] font-semibold tracking-wider text-brand uppercase">
                    {stat.label}
                  </p>
                  <p className="font-display mt-1 text-lg font-bold text-white sm:text-xl">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Core Promises */}
        <RevealOnScroll>
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-lg"
                >
                  <div
                    className={`h-1 w-14 rounded-full bg-gradient-to-r ${item.accent}`}
                  />
                  <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-display mt-4 text-lg font-bold text-foreground">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </section>
        </RevealOnScroll>

        {/* Hardware Pipeline */}
        <RevealOnScroll>
          <section className="rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-brand-soft/35 p-6 sm:p-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  From Verified Source to Your Desk
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                <Globe className="h-3.5 w-3.5" />
                Nationwide Bangladesh Operations
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {PIPELINE.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">
                    <Layers className="h-3 w-3" />
                    {item.step}
                  </span>
                  <h3 className="font-display mt-3 text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </RevealOnScroll>

        {/* Safety & Clarity Standards */}
        <RevealOnScroll>
          <section className="grid gap-6 rounded-3xl border border-border bg-surface p-6 sm:p-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                How we keep every order safe &amp; simple
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                From mandatory OTP protection on sign-in and checkout to verified buyer reviews, every layer of OZYIN is designed around transparency.
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  title: "Clear BDT Pricing",
                  desc: "All prices and Dhaka / Outside-Dhaka delivery rates appear clearly before confirmation—no surprise fees.",
                },
                {
                  title: "Mandatory OTP Security",
                  desc: "Every sign-in and order goes through quick 6-digit OTP verification so your account stays protected.",
                },
                {
                  title: "Verified Buyer Reviews",
                  desc: "Reviews can only be submitted after an order is officially delivered, keeping ratings honest and reliable.",
                },
                {
                  title: "7-Day Defect Check",
                  desc: "Received a damaged or mismatched item? Contact our support desk within 7 days with an unboxing video for fast replacement.",
                },
              ].map((point) => (
                <div
                  key={point.title}
                  className="rounded-2xl border border-border bg-surface-subtle p-4 transition-colors hover:border-brand/35"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{point.title}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {point.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </RevealOnScroll>
      </div>
    </StorefrontShell>
  );
}
