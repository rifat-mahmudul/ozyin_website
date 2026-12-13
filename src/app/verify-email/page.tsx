"use client";

import { KeyRound, RefreshCw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { CustomerAuthShell } from "@/features/auth/customer-auth-shell";
import { getErrorMessage } from "@/lib/utils";
import {
  resendVerificationRequest,
  verifyEmailRequest,
} from "@/services/auth.service";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [challengeId, setChallengeId] = useState(searchParams.get("challengeId") ?? "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyEmailRequest({
        ...(challengeId ? { challengeId } : {}),
        ...(email.trim() ? { email: email.trim() } : {}),
        otp: otp.trim(),
      });
      toast.success("Email Verified!", "You can now sign in to your account.");
      router.push("/login");
    } catch (err) {
      toast.error("Verification failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || cooldown > 0) return;
    setLoading(true);
    try {
      const msg = await resendVerificationRequest(email.trim());
      setChallengeId("");
      toast.info("Verification code requested", msg);
      setCooldown(60);
    } catch (err) {
      toast.error("Could not resend", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerAuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit OTP code sent to your inbox to activate your account."
      footerLink={{
        prompt: "Already verified?",
        label: "Go to Sign In",
        href: "/login",
      }}
    >
      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="ve-email">Email Address</Label>
          <Input
            id="ve-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ve-otp">6-Digit OTP</Label>
          <Input
            id="ve-otp"
            required
            inputMode="numeric"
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
          {loading ? "Verifying..." : "Activate Account"}
        </Button>

        <button
          type="button"
          disabled={!email.trim() || cooldown > 0 || loading}
          onClick={() => void handleResend()}
          className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-brand disabled:opacity-40 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {cooldown > 0
            ? `Resend code in ${cooldown}s`
            : "Resend verification code"}
        </button>
      </form>
    </CustomerAuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
