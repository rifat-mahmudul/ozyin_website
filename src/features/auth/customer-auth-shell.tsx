"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

import { BrandLogo } from "@/components/shared/brand-logo";

interface CustomerAuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footerLink?: {
    prompt: string;
    label: string;
    href: string;
  };
}

export function CustomerAuthShell({
  title,
  subtitle,
  children,
  footerLink,
}: CustomerAuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      {/* 70% Left: Unique Bespoke Tech Mesh Gradient Art Canvas */}
      <div className="relative hidden overflow-hidden bg-[#080a0f] lg:flex lg:w-[70%] lg:flex-col lg:justify-between lg:p-10">
        {/* Futuristic Mesh & Radial Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(65% 60% at 18% 22%, rgba(250, 81, 0, 0.34) 0%, transparent 70%), radial-gradient(55% 55% at 84% 78%, rgba(56, 189, 248, 0.24) 0%, transparent 70%), radial-gradient(45% 45% at 52% 48%, rgba(168, 85, 247, 0.14) 0%, transparent 70%)",
          }}
        />
        <div aria-hidden="true" className="tech-grid-bg absolute inset-0 opacity-70" />

        {/* Orbital Geometric Light Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[370px] w-[370px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[210px] w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-brand/25 via-transparent to-sky-400/20 blur-xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/">
            <BrandLogo size="lg" onDark />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-200 backdrop-blur-sm transition-colors hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <span>OZYIN CUSTOMER PORTAL</span>
          <span>OTP • CSRF • BDT COMMERCE</span>
        </div>
      </div>

      {/* 30% Right: Clean Focused Auth Column */}
      <div className="flex flex-1 flex-col justify-between bg-surface px-6 py-8 sm:px-10 lg:w-[30%] lg:min-w-[380px] lg:border-l lg:border-border">
        <div className="flex items-center justify-between lg:hidden">
          <Link href="/">
            <BrandLogo size="md" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Store
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-sm py-8">
          <div className="mb-6 space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          </div>

          {children}

          {footerLink && (
            <p className="mt-6 text-center text-xs text-muted-foreground">
              {footerLink.prompt}{" "}
              <Link
                href={footerLink.href}
                className="font-semibold text-brand hover:underline"
              >
                {footerLink.label}
              </Link>
            </p>
          )}
        </div>

        <p className="text-center text-[11px] text-muted-foreground">
          © 2026 OZYIN Bangladesh
        </p>
      </div>
    </div>
  );
}
