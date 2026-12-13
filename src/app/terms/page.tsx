import type { Metadata } from "next";
import { CheckCircle2, FileText, ShieldCheck, Truck, Wallet } from "lucide-react";
import Link from "next/link";

import { RevealOnScroll } from "@/components/shared/reveal-on-scroll";
import { StorefrontShell } from "@/components/shared/storefront-shell";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Clear terms covering account OTP rules, transparent BDT pricing, payment verification, nationwide delivery, returns, and warranty support at OZYIN Bangladesh.",
};

const QUICK_HIGHLIGHTS = [
  {
    icon: Wallet,
    title: "Upfront BDT Pricing",
    desc: "Zero hidden surcharges; delivery rates shown cleanly before confirmation.",
  },
  {
    icon: Truck,
    title: "1–4 Day Delivery",
    desc: "1–2 days across Dhaka Metro, 2–4 business days nationwide.",
  },
  {
    icon: ShieldCheck,
    title: "7-Day Unboxing Help",
    desc: "Fast replacement support for verified transit damage or defects.",
  },
  {
    icon: CheckCircle2,
    title: "Genuine Reviews",
    desc: "Only delivered orders unlock verified product review privileges.",
  },
];

const TERMS = [
  {
    id: "account",
    title: "1. Account Registration & OTP Security",
    body: [
      "To shop or contact live support on OZYIN Bangladesh, you agree to register with accurate contact information—including an active email address and a valid Bangladeshi mobile number (01XXXXXXXXX).",
      "All Customer, Staff, and Admin logins as well as checkouts use mandatory 6-digit OTP verification to prevent unauthorized orders and protect your personal details.",
    ],
  },
  {
    id: "pricing",
    title: "2. Product Accuracy & BDT Pricing",
    body: [
      "All product prices on OZYIN are listed in Bangladeshi Taka (BDT / ৳). Applicable delivery fees (Dhaka Metro vs. Outside Dhaka) and active coupon or bundle savings are calculated transparently prior to checkout.",
      "While our catalog updates stock in real time, OZYIN reserves the right to cancel or revise an order if a sudden stock discrepancy or technical pricing error occurs—with immediate full refund of any advance digital payment.",
    ],
  },
  {
    id: "payments",
    title: "3. Order Confirmation & Payment Methods",
    body: [
      "We accept Cash on Delivery (COD), bKash, and Nagad. For digital MFS payments, submitting an accurate Transaction ID (TrxID) and sender reference helps our team verify payment promptly.",
      "Certain high-value or Outside-Dhaka orders may require advance delivery fee verification as displayed clearly during checkout.",
    ],
  },
  {
    id: "shipping",
    title: "4. Dispatch & Delivery Windows",
    body: [
      "Confirmed orders inside Dhaka Metro typically arrive within 1–2 business days after dispatch. Deliveries outside Dhaka across all 64 districts usually arrive within 2–4 business days depending on courier routing.",
      "Customers should ensure their registered phone number remains reachable so the courier rider can coordinate doorstep delivery smoothly.",
    ],
  },
  {
    id: "warranty",
    title: "5. Returns, Replacements & Brand Warranty",
    body: [
      "Please inspect parcel outer packaging at handover. If an item arrives physically damaged, non-functional out of the box, or mismatched from your order, contact our support desk within 7 days of delivery along with a clear, uncut unboxing video.",
      "Official manufacturer warranty coverage applies where stated on the product listing. Physical misuse, liquid exposure, voltage surge damage, or broken warranty seals void replacement eligibility.",
    ],
  },
  {
    id: "promotions",
    title: "6. Flash Deals, Bundles & Coupon Usage",
    body: [
      "Flash Deals and curated hardware Bundles run on limited inventory and scheduled countdown windows. Promotional discounts apply while stock lasts and cannot be combined retroactively on completed orders unless explicitly stated.",
    ],
  },
  {
    id: "reviews",
    title: "7. Verified Buyer Reviews & Conduct",
    body: [
      "Only customers whose orders reach Delivered status can publish verified product reviews. Reviews containing spam, misleading claims, offensive language, or unrelated promotional links may be declined during moderation.",
    ],
  },
  {
    id: "law",
    title: "8. Governing Law & Support Resolution",
    body: [
      "These Terms & Conditions are governed by the applicable laws of the People's Republic of Bangladesh. Any order dispute is handled first in good faith by our Dhaka Customer Care desk to ensure a fair outcome.",
    ],
  },
];

export default function TermsPage() {
  return (
    <StorefrontShell showExploreProducts={false}>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Black + Brand Gradient Cover */}
        <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b0d13] via-[#1c110c] to-[#9e2b00] p-8 text-white shadow-[0_24px_60px_-20px_rgba(11,13,19,0.55)] sm:p-11">
          <div
            aria-hidden="true"
            className="tech-grid-bg pointer-events-none absolute inset-0 opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-brand/30 blur-3xl"
          />

          <div className="relative space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/20 px-3.5 py-1 text-xs font-semibold text-white">
                <FileText className="h-3.5 w-3.5 text-brand" />
                Store Policies &amp; Guidelines
              </span>
              <span className="font-mono text-xs text-zinc-300">
                Effective: December 2026 • OZYIN Bangladesh
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Terms &amp; Conditions
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              Straightforward store rules designed to keep pricing honest, deliveries dependable, and warranty support hassle-free.
            </p>

            {/* Quick-Jump Section Pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {TERMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="rounded-full border border-white/15 bg-black/25 px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-brand hover:bg-brand hover:text-white"
                >
                  {item.title}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Key Terms Summary */}
        <RevealOnScroll>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex h-full flex-col rounded-2xl border border-border bg-surface p-4 shadow-xs"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="font-display mt-3 text-sm font-bold text-foreground">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </section>
        </RevealOnScroll>

        {/* Terms Clauses */}
        <RevealOnScroll>
          <div className="space-y-6 rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-9">
            {TERMS.map((item) => (
              <section
                id={item.id}
                key={item.id}
                className="scroll-mt-32 space-y-2.5 border-b border-border/70 pb-6 last:border-0 last:pb-0"
              >
                <h2 className="font-display text-lg font-bold text-foreground sm:text-xl">
                  {item.title}
                </h2>
                <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}

            <div className="rounded-2xl border border-border bg-surface-subtle p-4 text-xs text-muted-foreground">
              Need clarification on any clause?{" "}
              <Link
                href="/contact"
                className="font-semibold text-brand hover:underline"
              >
                Contact our support desk
              </Link>{" "}
              or read our{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-brand hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </StorefrontShell>
  );
}
