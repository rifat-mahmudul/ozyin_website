"use client";

import {
  CheckCircle2,
  Clock,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";

import { useStore } from "@/components/providers/store-provider";
import { RevealOnScroll } from "@/components/shared/reveal-on-scroll";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Button } from "@/components/ui/button";
import { formatBdt } from "@/lib/utils";

export default function ContactPage() {
  const { settings, openSupport } = useStore();

  return (
    <StorefrontShell showExploreProducts={false}>
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Black + Brand Gradient Hero */}
        <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b0d13] via-[#1c110c] to-[#9e2b00] p-8 text-white shadow-[0_24px_60px_-20px_rgba(11,13,19,0.55)] sm:p-12">
          <div
            aria-hidden="true"
            className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-6 h-64 w-64 rounded-full bg-brand/30 blur-3xl"
          />

          <div className="relative grid items-end gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/20 px-3.5 py-1 text-xs font-semibold text-white">
                <Headphones className="h-3.5 w-3.5 text-brand" />
                Customer Care &amp; Help Desk
              </span>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Contact OZYIN Support
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                Need spec advice, warranty guidance, bKash/Nagad TrxID confirmation, or live delivery updates? Our Dhaka support team responds quickly with real answers.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 lg:col-span-5">
              {[
                { label: "Live Chat", value: "< 15 min" },
                { label: "Email Desk", value: "< 12 hrs" },
                { label: "Availability", value: "Sat – Thu" },
              ].map((sla) => (
                <div
                  key={sla.label}
                  className="rounded-2xl border border-white/15 bg-black/25 p-3.5 backdrop-blur-xs"
                >
                  <p className="text-[10px] font-semibold tracking-wider text-brand uppercase">
                    {sla.label}
                  </p>
                  <p className="font-display mt-1 text-base font-bold text-white sm:text-lg">
                    {sla.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Channels & Live Chat */}
        <RevealOnScroll>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Mail className="h-5 w-5" />
                  </div>
                  <h2 className="font-display mt-4 text-base font-bold text-foreground">
                    Email Support
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    For invoice copies, warranty inquiries, unboxing claims, and corporate bulk tech orders.
                  </p>
                </div>
                <a
                  href="mailto:support@ozyin.com"
                  className="mt-4 inline-block font-mono text-sm font-semibold text-brand hover:underline"
                >
                  support@ozyin.com
                </a>
              </div>

              <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Clock className="h-5 w-5" />
                  </div>
                  <h2 className="font-display mt-4 text-base font-bold text-foreground">
                    Support Desk Hours
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Active live chat specialists &amp; dispatch coordination across Bangladesh.
                  </p>
                </div>
                <p className="mt-4 font-mono text-xs font-semibold text-foreground sm:text-sm">
                  Sat – Thu: 10:00 AM – 8:00 PM BST
                </p>
              </div>

              <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h2 className="font-display mt-4 text-base font-bold text-foreground">
                    Dhaka Fulfillment Hub
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Banani Commercial Area, Dhaka 1213, Bangladesh. Nationwide shipping across all 64 districts via trusted couriers.
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Active Dispatch Center
                </span>
              </div>

              <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Phone className="h-5 w-5" />
                  </div>
                  <h2 className="font-display mt-4 text-base font-bold text-foreground">
                    Payment &amp; Shipping Rates
                  </h2>
                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <p>
                      Cash on Delivery &amp; Official bKash Online Payment supported nationwide.
                    </p>
                  </div>
                </div>
                <p className="mt-4 font-mono text-xs font-semibold text-foreground">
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

            {/* Direct Live Chat Panel */}
            <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-brand-soft/45 p-6 shadow-xs sm:p-8 lg:col-span-5">
              <div className="space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-[#ff722e] text-white shadow-md">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
                    Start a Live Support Chat
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Signed-in customers can open a direct live thread with our specialists. Every reply, order reference, and read/seen status stays organized in your inbox.
                </p>

                <div className="space-y-2.5 rounded-2xl border border-border bg-surface p-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Keep these handy for faster resolution
                  </div>
                  <ul className="space-y-1.5 pl-6 list-disc">
                    <li>Your Order ID (e.g. <span className="font-mono text-foreground">OZY-...</span>) or product link</li>
                    <li>bKash / Nagad TrxID if asking about payment verification</li>
                    <li>Uncut unboxing video for any 7-day transit damage claims</li>
                  </ul>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button type="button" onClick={openSupport} className="flex-1 gap-2">
                  <Zap className="h-4 w-4" />
                  Open Live Chat
                </Button>
                <Link href="/support" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Support Inbox Page
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </StorefrontShell>
  );
}
