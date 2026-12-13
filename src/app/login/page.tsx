"use client";

import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { CustomerAuthShell } from "@/features/auth/customer-auth-shell";
import { getErrorMessage, normalizeBdPhoneInput } from "@/lib/utils";
import {
  loginRequest,
  resendLoginOtpRequest,
  verifyLoginOtpRequest,
} from "@/services/auth.service";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const { handlePostLoginSync } = useStore();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [otpDestination, setOtpDestination] = useState("");
  const [otpChannel, setOtpChannel] = useState<"EMAIL" | "SMS">("EMAIL");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const rawRedirect = searchParams.get("redirect") ?? "";
  const redirectTo =
    rawRedirect.startsWith("/") &&
    !rawRedirect.startsWith("//") &&
    !rawRedirect.startsWith("/\\")
      ? rawRedirect
      : "/account";

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(
      () => setCooldown((c) => Math.max(0, c - 1)),
      1000,
    );
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = identifier.trim();
    const formatted = cleaned.includes("@")
      ? cleaned.toLowerCase()
      : normalizeBdPhoneInput(cleaned);
    setLoading(true);
    try {
      const challenge = await loginRequest({ identifier: formatted, password });
      setChallengeId(challenge.challengeId);
      setOtpDestination(challenge.destination);
      setOtpChannel(challenge.channel);
      setOtp("");
      setPassword("");
      setCooldown(challenge.resendAvailableInSeconds || 60);
      toast.info(
        "Verification Code Sent",
        `Enter the 6-digit OTP sent to ${challenge.destination}.`,
      );
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error("Sign in failed", msg);
      if (msg.toLowerCase().includes("verify") && cleaned.includes("@")) {
        router.push(`/verify-email?email=${encodeURIComponent(cleaned.toLowerCase())}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!challengeId) return;
    setLoading(true);
    try {
      await verifyLoginOtpRequest({ challengeId, otp: otp.trim() });
      await handlePostLoginSync();
      toast.success("Welcome back!");
      router.push(redirectTo);
    } catch (err) {
      toast.error("OTP verification failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!challengeId || cooldown > 0) return;
    setLoading(true);
    try {
      const next = await resendLoginOtpRequest(challengeId);
      setChallengeId(next.challengeId);
      setOtpDestination(next.destination);
      setOtpChannel(next.channel);
      setCooldown(next.resendAvailableInSeconds || 60);
      toast.info("Code Resent", `A new 6-digit OTP was sent to ${next.destination}.`);
    } catch (err) {
      toast.error("Could not resend code", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerAuthShell
      title={challengeId ? "Verify your sign-in" : "Welcome back"}
      subtitle={
        challengeId
          ? "Enter the 6-digit security code we sent to confirm your login."
          : "Sign in with your email address or BD mobile number."
      }
      footerLink={{
        prompt: "New to OZYIN?",
        label: "Create an account",
        href: "/register",
      }}
    >
      {!challengeId ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="login-identifier">Email or Mobile Number</Label>
            <Input
              id="login-identifier"
              type="text"
              required
              autoComplete="username"
              placeholder="you@example.com or 017XXXXXXXX"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-pass">Password</Label>
              <Link
                href="/forgot-password"
                className="text-[11px] font-semibold text-brand hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="login-pass"
                type={showPass ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute top-2.5 right-3 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full h-10" disabled={loading}>
            <Lock className="h-4 w-4" />
            {loading ? "Sending OTP..." : "Continue with OTP"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="rounded-xl border border-border bg-surface-subtle p-3 text-xs text-muted-foreground">
            Code sent via{" "}
            <strong className="text-foreground">
              {otpChannel === "SMS" ? "SMS" : "Email"}
            </strong>{" "}
            to{" "}
            <strong className="font-mono text-foreground">{otpDestination}</strong>.
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="login-otp">6-Digit OTP</Label>
            <Input
              id="login-otp"
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="text-center font-mono text-lg tracking-[0.35em]"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-10"
            disabled={loading || otp.length !== 6}
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Verifying..." : "Verify & Sign In"}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setChallengeId(null);
                setOtp("");
              }}
              className="inline-flex items-center gap-1 font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={() => void handleResend()}
              className="inline-flex items-center gap-1 font-semibold text-brand disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
            </button>
          </div>
        </form>
      )}
    </CustomerAuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <LoginFormContent />
    </Suspense>
  );
}
