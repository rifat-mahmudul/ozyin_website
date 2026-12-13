"use client";

import { KeyRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { CustomerAuthShell } from "@/features/auth/customer-auth-shell";
import { getErrorMessage } from "@/lib/utils";
import { resetPasswordRequest } from "@/services/auth.service";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const msg = await resetPasswordRequest({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      toast.success("Password Reset", msg);
      router.push("/login");
    } catch (err) {
      toast.error("Reset failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerAuthShell
      title="Reset password"
      subtitle="Enter the 6-digit OTP code from your email and choose a new password."
      footerLink={{
        prompt: "Back to account access?",
        label: "Sign In",
        href: "/login",
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="rp-email">Email</Label>
          <Input
            id="rp-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rp-otp">6-Digit OTP</Label>
          <Input
            id="rp-otp"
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

        <div className="space-y-1.5">
          <Label htmlFor="rp-pass">New Password (min 8 chars)</Label>
          <Input
            id="rp-pass"
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          className="w-full h-10"
          disabled={loading || otp.length !== 6}
        >
          <KeyRound className="h-4 w-4" />
          {loading ? "Resetting..." : "Update Password"}
        </Button>
      </form>
    </CustomerAuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
