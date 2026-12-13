import type { Metadata } from "next";
import { Database, KeyRound, Lock, ShieldCheck, UserCheck } from "lucide-react";

import { RevealOnScroll } from "@/components/shared/reveal-on-scroll";
import { StorefrontShell } from "@/components/shared/storefront-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How OZYIN Bangladesh collects, encrypts, uses, and protects your account information, mobile number, delivery details, and order history.",
};

const SECURITY_PILLARS = [
  {
    icon: KeyRound,
    title: "Mandatory Login OTP",
    desc: "Every account sign-in uses a 6-digit OTP verification challenge.",
  },
  {
    icon: Lock,
    title: "Hashed Credentials",
    desc: "Passwords are encrypted with strong bcrypt hashing—never readable in plain text.",
  },
  {
    icon: UserCheck,
    title: "No Data Resale",
    desc: "We never sell or rent phone numbers, emails, or order history to brokers.",
  },
  {
    icon: Database,
    title: "Minimal Sharing",
    desc: "Only courier-required delivery fields go to our shipping partners.",
  },
];

const SECTIONS = [
  {
    id: "collect",
    title: "1. Information We Collect",
    body: [
      "When you create an account or place an order on OZYIN, we collect your full name, email address, Bangladeshi mobile number (01XXXXXXXXX format), and shipping address details (division, district, area, and street).",
      "When you pay digitally through bKash or Nagad, we store only the transaction ID (TrxID) and sender digits you enter so our finance team can verify and confirm your order.",
    ],
  },
  {
    id: "usage",
    title: "2. How We Use Your Information",
    body: [
      "To verify registrations, password resets, checkouts, and sign-ins through 6-digit One-Time Passwords (OTP) and block unauthorized account access.",
      "To pack, dispatch, and deliver your tech gear anywhere across Bangladesh, and allow delivery riders to reach you smoothly.",
      "To send essential transactional updates including order confirmation, courier dispatch notices, delivery completion alerts, and verified review invitations.",
      "To maintain your live support chat history so our Dhaka support desk can resolve warranty or delivery tickets with full context.",
    ],
  },
  {
    id: "security",
    title: "3. Security & Account Protection",
    body: [
      "All user passwords are stored using salted cryptographic hashing (bcrypt). Active login sessions run on HTTP-only cookies protected against CSRF and token tampering.",
      "You can review your active account profile, update saved delivery addresses, or manage password security anytime from your Account Settings.",
    ],
  },
  {
    id: "storage",
    title: "4. Cookies & Local Storage",
    body: [
      "We use strictly necessary authentication cookies and browser storage to preserve your shopping cart, recently viewed hardware items, and your local search history convenience.",
      "You can clear your saved search history directly inside the OZYIN search modal with a single click at any time.",
    ],
  },
  {
    id: "couriers",
    title: "5. Courier & Fulfillment Partners",
    body: [
      "To complete physical deliveries, only the fields needed for doorstep fulfillment (recipient name, mobile number, and delivery address) are shared with our licensed courier partners in Bangladesh.",
    ],
  },
  {
    id: "rights",
    title: "6. Updating or Deleting Your Data",
    body: [
      "You may edit your name, mobile number, and shipping addresses directly inside your Account Profile at any time.",
      "For assistance updating or removing eligible records where permitted under applicable Bangladeshi law, reach out to support@ozyin.com or open a Live Support chat.",
    ],
  },
  {
    id: "updates",
    title: "7. Policy Updates & Contact",
    body: [
      "As we add new tech features or security enhancements, we may update this Privacy Policy and revise the Effective Date below. Questions regarding data privacy can always be directed to support@ozyin.com.",
    ],
  },
];

export default function PrivacyPolicyPage() {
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
            className="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full bg-brand/30 blur-3xl"
          />

          <div className="relative space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/20 px-3.5 py-1 text-xs font-semibold text-white">
                <Lock className="h-3.5 w-3.5 text-brand" />
                Data &amp; Account Protection
              </span>
              <span className="font-mono text-xs text-zinc-300">
                Effective: December 2026 • OZYIN Bangladesh
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              We believe great tech commerce starts with clear privacy. Here is exactly what information we collect, why we need it, and how we lock it down.
            </p>

            {/* Smooth-Scroll Section Pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="rounded-full border border-white/15 bg-black/25 px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-brand hover:bg-brand hover:text-white"
                >
                  {s.title}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Security Overview Strip */}
        <RevealOnScroll>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECURITY_PILLARS.map((item) => {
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

        {/* Detailed Policy Sections */}
        <RevealOnScroll>
          <div className="space-y-6 rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-9">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 text-xs leading-relaxed text-emerald-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                OZYIN only collects information required to deliver genuine tech products across Bangladesh, secure logins/orders via 6-digit OTP, and provide responsive customer care.
              </span>
            </div>

            {SECTIONS.map((sec) => (
              <section
                id={sec.id}
                key={sec.id}
                className="scroll-mt-32 space-y-2.5 border-b border-border/70 pb-6 last:border-0 last:pb-0"
              >
                <h2 className="font-display text-lg font-bold text-foreground sm:text-xl">
                  {sec.title}
                </h2>
                <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {sec.body.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </RevealOnScroll>
      </div>
    </StorefrontShell>
  );
}
