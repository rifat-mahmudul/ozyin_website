"use client";

import {
  CheckCircle2,
  Headphones,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";

import { useStore } from "@/components/providers/store-provider";
import { BrandLogo } from "@/components/shared/brand-logo";
import { formatBdt } from "@/lib/utils";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-current"
        aria-hidden="true"
      >
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H8v3h2.2V21h3.3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="18" x="3" y="3" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle
          cx="17.5"
          cy="6.5"
          r="0.8"
          className="fill-current stroke-none"
        />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-current"
        aria-hidden="true"
      >
        <path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.8 2.8 0 0 0-2 2C2 9 2 12 2 12s0 3 .4 4.8a2.8 2.8 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.8 2.8 0 0 0 2-2c.4-1.8.4-4.8.4-4.8s0-3-.4-4.8zM10 15.2V8.8l5.5 3.2-5.5 3.2z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 fill-current"
        aria-hidden="true"
      >
        <path d="M6.9 8.5a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8zM5.2 19.5V10h3.3v9.5H5.2zm5.4-9.5h3.2v1.3h.1c.4-.8 1.5-1.6 3.1-1.6 3.3 0 3.9 2.1 3.9 4.9v4.9h-3.3v-4.3c0-1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.4h-3.3V10z" />
      </svg>
    ),
  },
];

export function StoreFooter() {
  const { settings, openSupport } = useStore();

  return (
    <footer className="relative mt-14 overflow-hidden border-t border-white/10 bg-gradient-to-b from-carbon via-[#0e1017] to-[#170e0a] text-zinc-300 print:hidden">
      {/* Subtle Top Brand Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-10 h-64 w-64 rounded-full bg-brand/12 blur-3xl"
      />

      {/* Customer Guarantees Strip — Evenly Spaced Grid */}
      <div className="border-b border-white/10 bg-carbon-elevated/60">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="flex h-full items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">
                Official Brand Warranty
              </p>
              <p className="mt-0.5 text-xs leading-snug text-zinc-400">
                Quality-checked tech gear before every dispatch
              </p>
            </div>
          </div>

          <div className="flex h-full items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Truck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">
                Fast Nationwide Delivery
              </p>
              <p className="mt-0.5 text-xs leading-snug text-zinc-400">
                Dhaka{" "}
                {formatBdt(settings?.insideDhakaDeliveryCharge ?? 60, {
                  compactDecimals: true,
                })}{" "}
                • Outside{" "}
                {formatBdt(settings?.outsideDhakaDeliveryCharge ?? 120, {
                  compactDecimals: true,
                })}
              </p>
            </div>
          </div>

          <div className="flex h-full items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Lock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">
                Safe &amp; Easy Checkout
              </p>
              <p className="mt-0.5 text-xs leading-snug text-zinc-400">
                Cash on Delivery &amp; secure online payments
              </p>
            </div>
          </div>

          <div className="flex h-full items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">
                OTP-Verified Orders
              </p>
              <p className="mt-0.5 text-xs leading-snug text-zinc-400">
                Quick 6-digit confirmation for your account safety
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="relative mx-auto grid max-w-[1440px] gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-6 lg:px-8">
        {/* Brand, Social Media & Contact */}
        <div className="space-y-4 lg:col-span-2">
          <div>
            <BrandLogo size="md" onDark />
          </div>

          <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
            Your trusted destination in Bangladesh for smartphones, wireless
            audio, fast chargers, smartwatches, and everyday tech accessories.
          </p>

          <div className="space-y-2 text-xs">
            <a
              href="mailto:support@ozyin.com"
              className="inline-flex items-center gap-2 font-mono text-zinc-200 transition-colors hover:text-brand"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-brand">
                <Mail className="h-3.5 w-3.5" />
              </span>
              support@ozyin.com
            </a>
            <div className="flex items-center gap-2 text-zinc-400">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300">
                <MapPin className="h-3.5 w-3.5" />
              </span>
              Banani Commercial Area, Dhaka 1213, Bangladesh
            </div>
          </div>

          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`OZYIN on ${item.name}`}
                title={item.name}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:text-white"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Group 1: Shop Tech */}
        <div className="space-y-3.5 text-xs">
          <p className="font-display text-xs font-semibold tracking-wider text-white uppercase">
            Shop Tech
          </p>
          <ul className="space-y-2.5 text-zinc-400">
            <li>
              <Link href="/shop" className="transition-colors hover:text-brand">
                All Tech Gear
              </Link>
            </li>
            <li>
              <Link
                href="/flash-sales"
                className="transition-colors hover:text-brand"
              >
                Flash Deals
              </Link>
            </li>
            <li>
              <Link
                href="/bundles"
                className="transition-colors hover:text-brand"
              >
                Combo Bundles
              </Link>
            </li>
            <li>
              <Link
                href="/shop?sortBy=trending"
                className="transition-colors hover:text-brand"
              >
                Trending Gear
              </Link>
            </li>
          </ul>
        </div>

        {/* Group 2: My Account */}
        <div className="space-y-3.5 text-xs">
          <p className="font-display text-xs font-semibold tracking-wider text-white uppercase">
            My Account
          </p>
          <ul className="space-y-2.5 text-zinc-400">
            <li>
              <Link
                href="/account"
                className="transition-colors hover:text-brand"
              >
                My Profile
              </Link>
            </li>
            <li>
              <Link
                href="/account/orders"
                className="transition-colors hover:text-brand"
              >
                Track My Orders
              </Link>
            </li>
            <li>
              <Link
                href="/account/addresses"
                className="transition-colors hover:text-brand"
              >
                Delivery Addresses
              </Link>
            </li>
            <li>
              <Link
                href="/account/security"
                className="transition-colors hover:text-brand"
              >
                Password &amp; Security
              </Link>
            </li>
          </ul>
        </div>

        {/* Group 3: Support & Team */}
        <div className="space-y-3.5 text-xs">
          <p className="font-display text-xs font-semibold tracking-wider text-white uppercase">
            Support
          </p>
          <ul className="space-y-2.5 text-zinc-400">
            <li>
              <Link
                href="/support"
                className="transition-colors hover:text-brand"
              >
                Help Center
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={openSupport}
                className="inline-flex items-center gap-1.5 text-left transition-colors hover:text-brand cursor-pointer"
              >
                <Headphones className="h-3.5 w-3.5 text-brand" />
                Live Support Chat
              </button>
            </li>
            <li>
              <Link
                href="/careers"
                className="transition-colors hover:text-brand"
              >
                Careers at OZYIN
              </Link>
            </li>
            <li>
              <a
                href="mailto:support@ozyin.com"
                className="transition-colors hover:text-brand"
              >
                Email Support
              </a>
            </li>
          </ul>
        </div>

        {/* Group 4 (Separate Group): Company & Legal */}
        <div className="space-y-3.5 text-xs">
          <p className="font-display text-xs font-semibold tracking-wider text-white uppercase">
            Company &amp; Legal
          </p>
          <ul className="space-y-2.5 text-zinc-400">
            <li>
              <Link
                href="/about"
                className="transition-colors hover:text-brand"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="transition-colors hover:text-brand"
              >
                Contact Us
              </Link>
            </li>
            <li>
              <Link
                href="/privacy-policy"
                className="transition-colors hover:text-brand"
              >
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="transition-colors hover:text-brand"
              >
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="border-t border-white/10 bg-black/25">
        <div className="mx-auto text-center max-w-[1440px] px-4 py-4 text-xs text-zinc-400 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © 2027 {settings?.storeName ?? "OZYIN"} Bangladesh. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
