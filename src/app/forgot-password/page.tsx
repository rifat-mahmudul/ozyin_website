"use client";

import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { CustomerAuthShell } from "@/features/auth/customer-auth-shell";
import { getErrorMessage } from "@/lib/utils";
import { forgotPasswordRequest } from "@/services/auth.service";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const msg = await forgotPasswordRequest(email.trim());
      toast.success("Reset Code Sent", msg);
      router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      toast.error("Request failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerAuthShell
      title="Forgot password"
      subtitle="Enter your registered email to receive a 6-digit password reset code."
      footerLink={{
        prompt: "Remembered your password?",
        label: "Back to Sign In",
        href: "/login",
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="fp-email">Email Address</Label>
          <Input
            id="fp-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full h-10" disabled={loading}>
          <Mail className="h-4 w-4" />
          {loading ? "Sending Code..." : "Send Reset OTP"}
        </Button>
      </form>
    </CustomerAuthShell>
  );
}
