"use client";

import { Eye, EyeOff, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { CustomerAuthShell } from "@/features/auth/customer-auth-shell";
import { getErrorMessage, normalizeBdPhoneInput } from "@/lib/utils";
import { registerRequest } from "@/services/auth.service";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const normalizedPhone = normalizeBdPhoneInput(phone.trim());
    if (!normalizedPhone) {
      toast.error(
        "Mobile number required",
        "Enter a valid BD mobile number (01XXXXXXXXX).",
      );
      return;
    }
    setLoading(true);
    try {
      const res = await registerRequest({
        name: name.trim(),
        email: email.trim(),
        phone: normalizedPhone,
        password,
      });
      toast.success(
        "Account Created",
        "Verify your email with the 6-digit OTP we sent.",
      );
      router.push(
        `/verify-email?email=${encodeURIComponent(res.user.email)}&challengeId=${encodeURIComponent(res.verification.challengeId)}`,
      );
    } catch (err) {
      toast.error("Registration failed", getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerAuthShell
      title="Create account"
      subtitle="Join OZYIN for saved delivery addresses, verified reviews, and fast checkout."
      footerLink={{
        prompt: "Already have an account?",
        label: "Sign in",
        href: "/login",
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="reg-name">Full Name</Label>
          <Input
            id="reg-name"
            required
            minLength={2}
            placeholder="Tariqul Islam"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-email">Email Address</Label>
          <Input
            id="reg-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-phone">BD Mobile Number *</Label>
          <Input
            id="reg-phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="017XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-pass">Password (min 8 chars)</Label>
          <div className="relative">
            <Input
              id="reg-pass"
              type={showPass ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label="Toggle password visibility"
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
          <UserPlus className="h-4 w-4" />
          {loading ? "Creating Account..." : "Register & Verify Email"}
        </Button>
      </form>
    </CustomerAuthShell>
  );
}
